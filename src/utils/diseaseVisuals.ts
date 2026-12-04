export interface VerifiedDiseasePhoto {
  pestId: string;
  imageUrl: string;
}

/**
 * Exact verified reference photographs matched 1-to-1 to entries in src/data/pests.ts.
 * Stored as root-relative URLs served by Vite dev & copied by copy-unbundled-src-assets on build,
 * avoiding static .jpg imports so pure logic remains node:test-compatible.
 */
export const VERIFIED_DISEASE_IMAGE_URLS: Record<string, string> = {
  soybean_ymv: '/src/assets/images/soybean_ymv_leaf_1796367476237.jpg',
  onion_purple_blotch: '/src/assets/images/onion_purple_blotch_1796367475933.jpg',
  sugarcane_red_rot: '/src/assets/images/sugarcane_red_rot_1796367477902.jpg',
  tomato_early_blight: '/src/assets/images/tomato_early_blight_1796367477319.jpg',
  cotton_pink_bollworm: '/src/assets/images/cotton_pink_bollworm_1796367477823.jpg',
  onion_thrips: '/src/assets/images/onion_thrips_damage_1796367478007.jpg',
};

export function getVerifiedPestImageUrl(pestId: string): string | null {
  return VERIFIED_DISEASE_IMAGE_URLS[pestId] ?? null;
}

interface MatchRule {
  pestId: string;
  cropKeywords: string[];
  diseaseKeywords: string[];
  excludeKeywords?: string[];
}

const MATCH_RULES: MatchRule[] = [
  {
    pestId: 'soybean_ymv',
    cropKeywords: ['soybean', 'soyabean', 'सोयाबीन'],
    diseaseKeywords: ['yellow mosaic', 'mosaic', 'ymv', 'मोझॅक', 'मोज़ेक', 'पिवळा मोझॅक', 'पीला मोज़ेक'],
  },
  {
    pestId: 'onion_purple_blotch',
    cropKeywords: ['onion', 'कांदा', 'प्याज'],
    diseaseKeywords: ['purple blotch', 'alternaria porri', 'पर्पल ब्लॉच', 'करपा', 'बैंगनी धब्बा'],
  },
  {
    pestId: 'onion_thrips',
    cropKeywords: ['onion', 'कांदा', 'प्याज'],
    diseaseKeywords: ['thrips', 'थ्रिप्स', 'फुलकिडे'],
  },
  {
    pestId: 'sugarcane_red_rot',
    cropKeywords: ['sugarcane', 'cane', 'ऊस', 'गन्ना'],
    diseaseKeywords: ['red rot', 'रेड रॉट', 'लाल कुजव्या', 'लाल सड़न'],
  },
  {
    pestId: 'tomato_early_blight',
    cropKeywords: ['tomato', 'टोमॅटो', 'टमाटर'],
    diseaseKeywords: ['early blight', 'alternaria solani', 'अर्ली ब्लाइट', 'लवकर येणारा करपा', 'अगेती झुलसा'],
    excludeKeywords: ['late blight', 'पछेती झुलसा', 'उशिरा येणारा करपा'],
  },
  {
    pestId: 'cotton_pink_bollworm',
    cropKeywords: ['cotton', 'कापूस', 'कपास'],
    diseaseKeywords: ['pink bollworm', 'bollworm', 'गुलाबी बोंड अळी', 'गुलाबी सुंडी'],
  },
];

/**
 * Matches an AI disease detection result strictly to a verified disease photo ONLY when both
 * the detected crop and the disease/pest accurately match. Returns null otherwise so an
 * unrelated crop/disease photo is never shown.
 */
export function matchVerifiedDiseaseVisual(
  cropDetected: string,
  diseaseName: string,
  isHealthy?: boolean
): VerifiedDiseasePhoto | null {
  if (isHealthy) return null;
  const cropNorm = String(cropDetected || '').toLowerCase().trim();
  const diseaseNorm = String(diseaseName || '').toLowerCase().trim();
  if (!diseaseNorm) return null;

  for (const rule of MATCH_RULES) {
    const hasExcluded = rule.excludeKeywords?.some((kw) => diseaseNorm.includes(kw));
    if (hasExcluded) continue;

    const diseaseMatched = rule.diseaseKeywords.some((kw) => diseaseNorm.includes(kw));
    if (!diseaseMatched) continue;

    // Require crop confirmation in either cropDetected or the diseaseName string itself
    const combinedCropContext = `${cropNorm} ${diseaseNorm}`;
    const cropMatched = rule.cropKeywords.some((kw) => combinedCropContext.includes(kw));
    if (!cropMatched) continue;

    const imageUrl = getVerifiedPestImageUrl(rule.pestId);
    if (imageUrl) {
      return { pestId: rule.pestId, imageUrl };
    }
  }

  return null;
}
