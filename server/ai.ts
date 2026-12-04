import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { CROPS } from '../src/data/crops.ts';
import { findVillage } from '../src/data/districts.ts';
import type {
  CropRecommendation,
  DiseaseDetectionResult,
  Language,
  WizardInput,
} from '../src/types.ts';

const GEMINI_MODEL = 'gemini-4-hydrogen';
const AI_TIMEOUT_MS = 28000;
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new AiServiceUnavailableError('AI model response timed out. Please try again.', 'AI_TIMEOUT'));
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callWithRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await withTimeout(fn(), AI_TIMEOUT_MS);
  } catch (err) {
    if (err instanceof AiServiceUnavailableError && (err.code === 'AI_NOT_CONFIGURED' || err.code === 'AI_TIMEOUT')) {
      throw err;
    }
    await new Promise((r) => setTimeout(r, 500));
    return await withTimeout(fn(), AI_TIMEOUT_MS);
  }
}

function langName(lang: Language): string {
  if (lang === 'mr') return 'Marathi (simple rural Marathi script)';
  if (lang === 'hi') return 'Hindi (simple Devanagari script)';
  return 'simple clear English';
}

export class AiServiceUnavailableError extends Error {
  readonly code: string;
  constructor(message: string, code = 'AI_UNAVAILABLE') {
    super(message);
    this.code = code;
  }
}

export async function detectCropDiseaseWithAI(params: {
  imageBase64: string;
  mimeType: string;
  lang: Language;
  cropHint?: string;
}): Promise<DiseaseDetectionResult> {
  const ai = getAiClient();
  if (!ai) {
    throw new AiServiceUnavailableError(
      'AI disease detection model is not configured on the server (GEMINI_API_KEY missing).',
      'AI_NOT_CONFIGURED'
    );
  }

  const mime = String(params.mimeType || '').toLowerCase();
  if (!ALLOWED_IMAGE_MIME.has(mime)) {
    throw new AiServiceUnavailableError(
      'Only JPEG, PNG, or WebP images are supported.',
      'INVALID_IMAGE_TYPE'
    );
  }

  const cleanedBase64 = params.imageBase64.replace(/^data:[^;]+;base64,/, '').trim();
  const approxBytes = Math.floor((cleanedBase64.length * 3) / 4);
  if (!cleanedBase64 || approxBytes > MAX_IMAGE_BYTES) {
    throw new AiServiceUnavailableError(
      'Image must be under 5 MB.',
      'IMAGE_TOO_LARGE'
    );
  }

  const prompt = [
    `You are an experienced Maharashtra agricultural plant pathologist assisting small and marginal farmers.`,
    `Inspect the attached photograph carefully.`,
    params.cropHint ? `Farmer thinks crop might be: ${params.cropHint}.` : '',
    `Respond in ${langName(params.lang)} using simple, practical language.`,
    `If the photo is NOT a crop/plant/leaf/stem/fruit, or is too blurry/dark/unclear to diagnose reliably, set isCropImage=false or uncertain=true and keep confidence low (<55).`,
    `Never guess confidently if symptoms are ambiguous—recommend Krishi Vigyan Kendra (KVK) or local Krishi Sahayak verification when uncertain.`,
    `Provide: predicted disease or pest name (or healthy if healthy plant), confidence percentage 0-100, visible symptoms in the photo, preventive guidance, and immediate safe low-cost actions.`,
  ]
    .filter(Boolean)
    .join('\n');

  const response = await callWithRetry(() =>
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mime,
              data: cleanedBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCropImage: { type: Type.BOOLEAN },
            cropDetected: { type: Type.STRING },
            diseaseName: { type: Type.STRING },
            isHealthy: { type: Type.BOOLEAN },
            confidence: { type: Type.INTEGER },
            uncertain: { type: Type.BOOLEAN },
            symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
            prevention: { type: Type.ARRAY, items: { type: Type.STRING } },
            immediateAction: { type: Type.ARRAY, items: { type: Type.STRING } },
            expertAdvice: { type: Type.STRING },
          },
          required: [
            'isCropImage',
            'cropDetected',
            'diseaseName',
            'isHealthy',
            'confidence',
            'uncertain',
            'symptoms',
            'prevention',
            'immediateAction',
            'expertAdvice',
          ],
        },
      },
    })
  );

  const rawText = response.text;
  if (!rawText) {
    throw new AiServiceUnavailableError('Model returned an empty response.', 'AI_EMPTY_RESPONSE');
  }

  const parsed = JSON.parse(rawText) as Omit<DiseaseDetectionResult, 'modelName' | 'analyzedAt'>;
  const clampedConfidence = Math.max(0, Math.min(100, Number(parsed.confidence) || 0));
  const uncertain = Boolean(parsed.uncertain) || !parsed.isCropImage || clampedConfidence < 65;

  return {
    isCropImage: Boolean(parsed.isCropImage),
    cropDetected: parsed.cropDetected || '',
    diseaseName: parsed.diseaseName || '',
    isHealthy: Boolean(parsed.isHealthy),
    confidence: clampedConfidence,
    uncertain,
    symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms.slice(0, 5) : [],
    prevention: Array.isArray(parsed.prevention) ? parsed.prevention.slice(0, 5) : [],
    immediateAction: Array.isArray(parsed.immediateAction) ? parsed.immediateAction.slice(0, 5) : [],
    expertAdvice: parsed.expertAdvice || '',
    modelName: GEMINI_MODEL,
    analyzedAt: new Date().toISOString(),
  };
}

export async function predictCropsWithAI(params: {
  input: WizardInput;
  weatherSummary?: string;
  lang: Language;
}): Promise<{ recommendations: CropRecommendation[]; summary: string; modelName: string }> {
  const ai = getAiClient();
  if (!ai) {
    throw new AiServiceUnavailableError(
      'AI crop prediction model is not configured on the server (GEMINI_API_KEY missing).',
      'AI_NOT_CONFIGURED'
    );
  }

  const { district, taluka, village } = findVillage(
    params.input.districtId,
    params.input.villageId,
    params.input.talukaId
  );

  const catalogSummary = CROPS.map((c) => ({
    id: c.id,
    name: c.name.en,
    seasons: c.seasons,
    soils: c.suitableSoils,
    waterNeed: c.waterNeed,
    durationDays: c.durationDays,
    costPerAcre:
      c.costPerAcre.seed +
      c.costPerAcre.fertilizer +
      c.costPerAcre.labour +
      c.costPerAcre.irrigation +
      c.costPerAcre.other,
    riskLevel: c.riskLevel,
  }));

  const prompt = [
    `You are an agronomist for Maharashtra, India advising a small/marginal farmer.`,
    `Farmer profile & farm conditions:`,
    `- Location: ${village.name.en}, Taluka ${taluka.name.en}, District ${district.name.en}, Maharashtra`,
    `- Farm size: ${params.input.acres} acres, land condition: ${params.input.landCondition}`,
    `- Soil: ${params.input.soilType}, soil test available: ${params.input.soilTestAvailable} (pH=${params.input.soilPh}, N=${params.input.soilNitrogen})`,
    `- Previous crop: ${params.input.previousCrop}`,
    `- Water source: ${params.input.waterSource}, reliability: ${params.input.waterReliability}, irrigation: ${params.input.irrigationMethod}`,
    `- Machinery access: ${params.input.machineryAccess}`,
    `- Budget/acre: ₹${params.input.budgetPerAcre}, seed+fertilizer budget/acre: ₹${params.input.seedFertilizerBudget}`,
    `- Season: ${params.input.season}, Goal: ${params.input.goal}, Experience: ${params.input.experience}, Limitation: ${params.input.limitation}`,
    params.input.selectionMode === 'choose' && params.input.chosenCropId
      ? `- Farmer specifically wants to evaluate cropId="${params.input.chosenCropId}" first (include it as rank #1 even if risky, with honest suitability).`
      : `- Farmer wants the AI model to recommend the top 3 most suitable crops.`,
    params.weatherSummary ? `- Current local forecast summary: ${params.weatherSummary}` : '',
    `Choose strictly 3 distinct cropIds from this catalog: ${JSON.stringify(catalogSummary)}`,
    `Write all reasons, practicalAlternatives, and overallSummary in ${langName(params.lang)}.`,
  ]
    .filter(Boolean)
    .join('\n');

  const response = await callWithRetry(() =>
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallSummary: { type: Type.STRING },
            top3: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  cropId: { type: Type.STRING },
                  suitability: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
                  practicalAlternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['cropId', 'suitability', 'score', 'reasons', 'practicalAlternatives'],
              },
            },
          },
          required: ['overallSummary', 'top3'],
        },
      },
    })
  );

  const rawText = response.text;
  if (!rawText) {
    throw new AiServiceUnavailableError('AI model returned empty response.', 'AI_EMPTY_RESPONSE');
  }

  const parsed = JSON.parse(rawText) as {
    overallSummary: string;
    top3: Array<{
      cropId: string;
      suitability: string;
      score: number;
      reasons: string[];
      practicalAlternatives: string[];
    }>;
  };

  const seen = new Set<string>();
  const mapped: CropRecommendation[] = [];

  for (const item of parsed.top3 || []) {
    const crop = CROPS.find((c) => c.id === item.cropId);
    if (!crop || seen.has(crop.id)) continue;
    seen.add(crop.id);

    const suit: 'best' | 'good' | 'risky' =
      item.suitability === 'best' || item.suitability === 'good' || item.suitability === 'risky'
        ? item.suitability
        : 'good';

    const totalCostPerAcre =
      crop.costPerAcre.seed +
      crop.costPerAcre.fertilizer +
      crop.costPerAcre.labour +
      crop.costPerAcre.irrigation +
      crop.costPerAcre.other;

    const toLocalized = (txt: string) => ({
      mr: txt,
      hi: txt,
      en: txt,
    });

    mapped.push({
      crop,
      score: Math.max(10, Math.min(100, Number(item.score) || 70)),
      suitability: suit,
      totalCostPerAcre,
      reasons: (item.reasons || []).slice(0, 3).map(toLocalized),
      practicalAlternatives: (item.practicalAlternatives || []).slice(0, 3).map(toLocalized),
      aiSummary: parsed.overallSummary,
      aiPowered: true,
    });
  }

  if (mapped.length === 0) {
    throw new AiServiceUnavailableError('AI output did not match supported crop catalog.', 'AI_PARSE_ERROR');
  }

  return {
    recommendations: mapped.slice(0, 3),
    summary: parsed.overallSummary || '',
    modelName: GEMINI_MODEL,
  };
}
