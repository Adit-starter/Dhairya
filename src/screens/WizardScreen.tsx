import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Cpu,
  Lock,
  Minus,
  Plus,
  Sparkles,
  Sprout,
} from 'lucide-react';
import type {
  CropRecommendation,
  FarmerExperience,
  FarmerGoal,
  FarmerProfile,
  IrrigationMethod,
  LandCondition,
  Language,
  Limitation,
  MachineryAccess,
  SavedCropPlan,
  Season,
  SoilLevel,
  SoilType,
  VillageWeatherRecord,
  WaterReliability,
  WaterSource,
  WizardInput,
} from '../types';
import { t } from '../data/translations';
import { findVillage } from '../data/districts';
import { CROPS } from '../data/crops';
import { SCHEMES } from '../data/schemes';
import { recommendCrops } from '../utils/recommend';
import { fetchAiCropRecommendationsApi } from '../services/apiClient';
import { ListenButton } from '../components/ListenButton';
import { SourceFooter } from '../components/SourceFooter';

interface WizardScreenProps {
  lang: Language;
  isOnline: boolean;
  initialProfile: FarmerProfile;
  weather: VillageWeatherRecord | null;
  onSavePlan: (plan: SavedCropPlan) => Promise<void>;
  onOpenSchemes: () => void;
  onCancel: () => void;
}

export const WizardScreen: React.FC<WizardScreenProps> = ({
  lang,
  isOnline,
  initialProfile,
  weather,
  onSavePlan,
  onOpenSchemes,
  onCancel,
}) => {
  // steps: 1..4 = form, 5 = analyzing, 6 = results
  const [step, setStep] = useState<number>(1);
  const [input, setInput] = useState<WizardInput>({
    experience: initialProfile.experience,
    goal: initialProfile.goal,
    budgetPerAcre: 20000,
    districtId: initialProfile.districtId,
    talukaId: initialProfile.talukaId,
    villageId: initialProfile.villageId,
    acres: initialProfile.acres || 2,
    soilType: initialProfile.soilType,
    soilTestAvailable: Boolean(initialProfile.soilTestAvailable),
    soilPh: initialProfile.soilPh ?? 'medium',
    soilNitrogen: initialProfile.soilNitrogen ?? 'medium',
    landCondition: initialProfile.landCondition ?? 'flat',
    previousCrop: 'none',
    waterSource: initialProfile.waterSource,
    waterReliability: initialProfile.waterReliability ?? 'till_winter',
    irrigationMethod: initialProfile.irrigationMethod ?? 'flood',
    machineryAccess: initialProfile.machineryAccess ?? 'rent',
    seedFertilizerBudget: 8000,
    season: 'kharif',
    selectionMode: 'suggest',
    chosenCropId: initialProfile.preferredCrops?.[0] || 'soybean',
    limitation: 'none',
  });

  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [isAiPowered, setIsAiPowered] = useState(false);
  const [selectedCropIdx, setSelectedCropIdx] = useState<number>(0);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    top3: true,
    expenses: true,
    weather: true,
    alternatives: true,
    schemes: false,
  });
  const [saving, setSaving] = useState(false);

  const { district, taluka, village } = findVillage(
    initialProfile.districtId,
    initialProfile.villageId,
    initialProfile.talukaId
  );

  useEffect(() => {
    if (step !== 5) return;
    let active = true;

    (async () => {
      if (isOnline) {
        try {
          const weatherSummary = weather
            ? `${weather.forecast.current_weather.temperature}°C, rain prob ${weather.forecast.daily.precipitation_probability_max[0]}%, alert: ${weather.alert.title.en}`
            : undefined;
          const aiRes = await fetchAiCropRecommendationsApi({
            input,
            weatherSummary,
            lang,
          });
          if (!active) return;
          setRecommendations(aiRes.recommendations);
          setIsAiPowered(true);
          setAiNotice(aiRes.summary || null);
          setSelectedCropIdx(0);
          setStep(6);
          return;
        } catch (err) {
          if (!active) return;
          const msg = err instanceof Error ? err.message : t('aiPlanningOfflineNotice', lang);
          setAiNotice(msg);
        }
      } else {
        setAiNotice(t('aiPlanningOfflineNotice', lang));
      }

      // Honest offline/fallback rule-based estimate (explicitly labeled as non-AI!)
      const ruleRecs = recommendCrops(input);
      if (!active) return;
      setRecommendations(ruleRecs);
      setIsAiPowered(false);
      setSelectedCropIdx(0);
      setStep(6);
    })();

    return () => {
      active = false;
    };
  }, [step, input, isOnline, lang, weather]);

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeRec = recommendations[selectedCropIdx] ?? recommendations[0];

  const handleSaveCurrentPlan = async () => {
    if (!activeRec || saving) return;
    setSaving(true);
    const plan: SavedCropPlan = {
      id: `plan_${Date.now()}`,
      createdAt: new Date().toISOString(),
      sowingDateISO: new Date().toISOString().slice(0, 10),
      cropId: activeRec.crop.id,
      acres: input.acres,
      districtId: initialProfile.districtId,
      talukaId: initialProfile.talukaId,
      villageId: initialProfile.villageId,
      season: input.season,
      suitability: activeRec.suitability,
      totalCost: activeRec.totalCostPerAcre * input.acres,
      expectedIncomeRange: [
        activeRec.crop.incomeRangePerAcre[0] * input.acres,
        activeRec.crop.incomeRangePerAcre[1] * input.acres,
      ],
      completedTaskIds: [],
      practicalAlternatives: activeRec.practicalAlternatives,
      weatherRiskNote: weather
        ? weather.alert.message
        : {
            mr: 'स्थानिक पावसाचा अंदाज पाहून पेरणी करा.',
            hi: 'स्थानीय बारिश देखकर बुवाई करें।',
            en: 'Check local rainfall before sowing.',
          },
      aiSummary: activeRec.aiSummary,
    };
    await onSavePlan(plan);
    setSaving(false);
  };

  const renderStepHeader = (titleKey: 'step1Title' | 'step2Title' | 'step3Title' | 'step4Title') => (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-bold text-[#166534]">
          {t('stepOf', lang)} {step} / 4
        </span>
        <div className="flex items-center gap-2" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <span
              key={n}
              className={`h-2.5 rounded-full transition-all ${
                n === step ? 'w-7 bg-[#166534]' : n < step ? 'w-2.5 bg-emerald-600' : 'w-2.5 bg-stone-300'
              }`}
            />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900">{t(titleKey, lang)}</h1>
        <ListenButton text={t(titleKey, lang)} lang={lang} compact />
      </div>
    </div>
  );

  // Step 1
  if (step === 1) {
    return (
      <div className="space-y-5">
        {renderStepHeader('step1Title')}

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <label className="block text-lg font-bold text-stone-900">{t('qExperience', lang)}</label>
          <p className="text-sm text-stone-600">{t('whyExperience', lang)}</p>
          <div className="grid grid-cols-1 gap-2.5">
            {(
              [
                { id: 'first_time', label: t('expFirstTime', lang), emoji: '🌱' },
                { id: '1_5_years', label: t('exp1to5', lang), emoji: '🌿' },
                { id: '5_plus_years', label: t('exp5plus', lang), emoji: '🌾' },
              ] as Array<{ id: FarmerExperience; label: string; emoji: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, experience: opt.id }))}
                className={`min-h-[56px] px-4 rounded-2xl border-2 flex items-center justify-between text-base font-bold transition-colors ${
                  input.experience === opt.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'bg-white border-stone-200 text-stone-800'
                }`}
              >
                <span>{opt.emoji} {opt.label}</span>
                {input.experience === opt.id && <Check className="w-5 h-5" />}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <label className="block text-lg font-bold text-stone-900">{t('qGoal', lang)}</label>
          <p className="text-sm text-stone-600">{t('whyGoal', lang)}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { id: 'more_income', label: t('goalIncome', lang), emoji: '💰' },
                { id: 'save_water', label: t('goalWater', lang), emoji: '💧' },
                { id: 'low_cost', label: t('goalLowCost', lang), emoji: '🪙' },
                { id: 'family_food', label: t('goalFood', lang), emoji: '🍚' },
              ] as Array<{ id: FarmerGoal; label: string; emoji: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, goal: opt.id }))}
                className={`min-h-[68px] p-3 rounded-2xl border-2 flex flex-col items-start justify-center text-left font-bold transition-colors ${
                  input.goal === opt.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'bg-white border-stone-200 text-stone-800'
                }`}
              >
                <span className="text-xl mb-1">{opt.emoji}</span>
                <span className="text-sm leading-snug">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <label htmlFor="budget-range" className="block text-lg font-bold text-stone-900">
            {t('qBudget', lang)}
          </label>
          <p className="text-sm text-stone-600">{t('whyBudget', lang)}</p>
          <div className="text-2xl font-bold text-[#166534] tabular-nums">
            ₹{input.budgetPerAcre.toLocaleString('en-IN')}{' '}
            <span className="text-sm font-medium text-stone-600">{t('perAcre', lang)}</span>
          </div>
          <input
            id="budget-range"
            type="range"
            min={8000}
            max={70000}
            step={2000}
            value={input.budgetPerAcre}
            onChange={(e) => setInput((p) => ({ ...p, budgetPerAcre: Number(e.target.value) }))}
            className="w-full dhairya-range"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[56px] px-5 rounded-2xl border-2 border-stone-300 bg-white text-stone-800 font-bold"
          >
            {t('back', lang)}
          </button>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="flex-1 min-h-[56px] rounded-2xl bg-[#166534] text-white text-lg font-bold shadow-sm hover:bg-[#14532d]"
          >
            {t('next', lang)}
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Farm & Land (NO village selector — uses locked registered village!)
  if (step === 2) {
    return (
      <div className="space-y-5">
        {renderStepHeader('step2Title')}

        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 flex items-center gap-3">
          <Lock className="w-5 h-5 text-[#166534] shrink-0" />
          <div>
            <div className="text-xs font-bold text-[#166534]">{t('lockedVillageLabel', lang)}</div>
            <div className="text-base font-bold text-stone-900">
              {village.name[lang]}, {taluka.name[lang]}, {district.name[lang]}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-2">
          <span className="block text-lg font-bold text-stone-900">{t('qAcres', lang)}</span>
          <p className="text-sm text-stone-600">{t('whyAcres', lang)}</p>
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              aria-label="Decrease acres"
              onClick={() => setInput((p) => ({ ...p, acres: Math.max(0.5, Number((p.acres - 0.5).toFixed(1))) }))}
              className="min-h-[56px] min-w-[56px] rounded-2xl border-2 border-stone-300 bg-stone-50 flex items-center justify-center"
            >
              <Minus className="w-6 h-6" />
            </button>
            <div className="text-2xl font-bold text-[#166534] tabular-nums">
              {input.acres} {t('acresUnit', lang)}
            </div>
            <button
              type="button"
              aria-label="Increase acres"
              onClick={() => setInput((p) => ({ ...p, acres: Math.min(25, Number((p.acres + 0.5).toFixed(1))) }))}
              className="min-h-[56px] min-w-[56px] rounded-2xl border-2 border-stone-300 bg-stone-50 flex items-center justify-center"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-lg font-bold text-stone-900">{t('qSoilType', lang)}</span>
          <p className="text-sm text-stone-600">{t('whySoil', lang)}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { id: 'black', label: t('soilBlack', lang), swatch: 'bg-stone-800' },
                { id: 'red', label: t('soilRed', lang), swatch: 'bg-amber-800' },
                { id: 'sandy', label: t('soilSandy', lang), swatch: 'bg-amber-300' },
                { id: 'loamy', label: t('soilLoamy', lang), swatch: 'bg-yellow-700' },
              ] as Array<{ id: SoilType; label: string; swatch: string }>
            ).map((soil) => (
              <button
                key={soil.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, soilType: soil.id }))}
                className={`min-h-[64px] p-3 rounded-2xl border-2 flex items-center gap-3 text-left font-bold ${
                  input.soilType === soil.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'bg-white border-stone-200 text-stone-800'
                }`}
              >
                <span className={`w-6 h-6 rounded-full shrink-0 border border-black/15 ${soil.swatch}`} />
                <span className="text-sm leading-tight">{soil.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-lg font-bold text-stone-900">{t('qSoilTest', lang)}</span>
          <div className="grid grid-cols-2 gap-2.5">
            {[true, false].map((val) => (
              <button
                key={String(val)}
                type="button"
                onClick={() => setInput((p) => ({ ...p, soilTestAvailable: val }))}
                className={`min-h-[52px] rounded-xl border-2 font-bold ${
                  input.soilTestAvailable === val
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : 'bg-white text-stone-800 border-stone-300'
                }`}
              >
                {val ? t('yes', lang) : t('no', lang)}
              </button>
            ))}
          </div>
          {input.soilTestAvailable && (
            <div className="pt-2 space-y-2 border-t border-stone-200">
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as SoilLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, soilPh: lvl }))}
                    className={`min-h-[44px] rounded-xl border text-xs font-bold ${
                      input.soilPh === lvl ? 'bg-emerald-100 border-[#166534] text-[#166534]' : 'border-stone-300'
                    }`}
                  >
                    pH: {lvl === 'low' ? t('lvlLow', lang) : lvl === 'medium' ? t('lvlMedium', lang) : t('lvlHigh', lang)}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as SoilLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, soilNitrogen: lvl }))}
                    className={`min-h-[44px] rounded-xl border text-xs font-bold ${
                      input.soilNitrogen === lvl ? 'bg-emerald-100 border-[#166534] text-[#166534]' : 'border-stone-300'
                    }`}
                  >
                    N: {lvl === 'low' ? t('lvlLow', lang) : lvl === 'medium' ? t('lvlMedium', lang) : t('lvlHigh', lang)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-base font-bold text-stone-900">{t('qLandCond', lang)}</span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'flat', label: t('condFlat', lang) },
                { id: 'sloping', label: t('condSloping', lang) },
                { id: 'low_lying', label: t('condLowLying', lang) },
              ] as Array<{ id: LandCondition; label: string }>
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, landCondition: c.id }))}
                className={`min-h-[52px] px-2 rounded-xl border-2 text-sm font-bold ${
                  input.landCondition === c.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'border-stone-200 text-stone-800'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <span className="block text-base font-bold text-stone-900 pt-2">{t('qPrevCrop', lang)}</span>
          <div className="flex flex-wrap gap-2">
            {[{ id: 'none', name: t('prevNone', lang) }, ...CROPS.slice(0, 6).map((c) => ({ id: c.id, name: `${c.emoji} ${c.name[lang]}` }))].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, previousCrop: item.id }))}
                className={`min-h-[44px] px-3 rounded-xl border text-sm font-semibold ${
                  input.previousCrop === item.id
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : 'bg-stone-50 text-stone-800 border-stone-300'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="min-h-[56px] px-5 rounded-2xl border-2 border-stone-300 bg-white text-stone-800 font-bold"
          >
            {t('back', lang)}
          </button>
          <button
            type="button"
            onClick={() => setStep(3)}
            className="flex-1 min-h-[56px] rounded-2xl bg-[#166534] text-white text-lg font-bold shadow-sm hover:bg-[#14532d]"
          >
            {t('next', lang)}
          </button>
        </div>
      </div>
    );
  }

  // Step 3: Water & Resources
  if (step === 3) {
    return (
      <div className="space-y-5">
        {renderStepHeader('step3Title')}

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-lg font-bold text-stone-900">{t('qWaterSource', lang)}</span>
          <p className="text-sm text-stone-600">{t('whyWater', lang)}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { id: 'borewell', label: t('wsBorewell', lang), emoji: '🚰' },
                { id: 'well', label: t('wsWell', lang), emoji: '🪣' },
                { id: 'canal', label: t('wsCanal', lang), emoji: '🌊' },
                { id: 'river', label: t('wsRiver', lang), emoji: '🏞️' },
                { id: 'rainfed', label: t('wsRainfed', lang), emoji: '🌧️' },
              ] as Array<{ id: WaterSource; label: string; emoji: string }>
            ).map((ws) => (
              <button
                key={ws.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, waterSource: ws.id }))}
                className={`min-h-[56px] p-3 rounded-2xl border-2 flex items-center gap-2 text-left font-bold ${
                  ws.id === 'rainfed' ? 'col-span-2' : ''
                } ${
                  input.waterSource === ws.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'bg-white border-stone-200 text-stone-800'
                }`}
              >
                <span className="text-xl">{ws.emoji}</span>
                <span className="text-sm leading-tight">{ws.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-base font-bold text-stone-900">{t('qWaterRel', lang)}</span>
          <div className="grid grid-cols-1 gap-2">
            {(
              [
                { id: 'all_year', label: t('wrAllYear', lang) },
                { id: 'till_winter', label: t('wrWinter', lang) },
                { id: 'monsoon_only', label: t('wrMonsoon', lang) },
              ] as Array<{ id: WaterReliability; label: string }>
            ).map((wr) => (
              <button
                key={wr.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, waterReliability: wr.id }))}
                className={`min-h-[52px] px-4 rounded-xl border-2 text-left font-bold flex items-center justify-between ${
                  input.waterReliability === wr.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'border-stone-200 text-stone-800'
                }`}
              >
                <span>{wr.label}</span>
                {input.waterReliability === wr.id && <Check className="w-5 h-5" />}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-base font-bold text-stone-900">{t('qIrrigation', lang)}</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'drip', label: t('irDrip', lang) },
                { id: 'sprinkler', label: t('irSprinkler', lang) },
                { id: 'flood', label: t('irFlood', lang) },
                { id: 'none', label: t('irNone', lang) },
              ] as Array<{ id: IrrigationMethod; label: string }>
            ).map((ir) => (
              <button
                key={ir.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, irrigationMethod: ir.id }))}
                className={`min-h-[52px] px-3 rounded-xl border-2 text-sm font-bold ${
                  input.irrigationMethod === ir.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'border-stone-200 text-stone-800'
                }`}
              >
                {ir.label}
              </button>
            ))}
          </div>

          <span className="block text-base font-bold text-stone-900 pt-2">{t('qMachinery', lang)}</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'own_tractor', label: t('machOwn', lang) },
                { id: 'rent', label: t('machRent', lang) },
                { id: 'manual', label: t('machManual', lang) },
                { id: 'none', label: t('machNone', lang) },
              ] as Array<{ id: MachineryAccess; label: string }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, machineryAccess: m.id }))}
                className={`min-h-[52px] px-3 rounded-xl border-2 text-sm font-bold ${
                  input.machineryAccess === m.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'border-stone-200 text-stone-800'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-2">
          <label htmlFor="seed-budget-range" className="block text-base font-bold text-stone-900">
            {t('qInputBudget', lang)}
          </label>
          <div className="text-xl font-bold text-[#166534] tabular-nums">
            ₹{input.seedFertilizerBudget.toLocaleString('en-IN')} / {t('acresUnit', lang)}
          </div>
          <input
            id="seed-budget-range"
            type="range"
            min={2000}
            max={25000}
            step={1000}
            value={input.seedFertilizerBudget}
            onChange={(e) => setInput((p) => ({ ...p, seedFertilizerBudget: Number(e.target.value) }))}
            className="w-full dhairya-range"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setStep(2)}
            className="min-h-[56px] px-5 rounded-2xl border-2 border-stone-300 bg-white text-stone-800 font-bold"
          >
            {t('back', lang)}
          </button>
          <button
            type="button"
            onClick={() => setStep(4)}
            className="flex-1 min-h-[56px] rounded-2xl bg-[#166534] text-white text-lg font-bold shadow-sm hover:bg-[#14532d]"
          >
            {t('next', lang)}
          </button>
        </div>
      </div>
    );
  }

  // Step 4
  if (step === 4) {
    return (
      <div className="space-y-5">
        {renderStepHeader('step4Title')}

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-lg font-bold text-stone-900">{t('qSeason', lang)}</span>
          <div className="grid grid-cols-1 gap-2.5">
            {(
              [
                { id: 'kharif', label: t('kharif', lang), emoji: '🌧️' },
                { id: 'rabi', label: t('rabi', lang), emoji: '❄️' },
                { id: 'summer', label: t('summer', lang), emoji: '☀️' },
              ] as Array<{ id: Season; label: string; emoji: string }>
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, season: s.id }))}
                className={`min-h-[56px] px-4 rounded-2xl border-2 flex items-center justify-between font-bold ${
                  input.season === s.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'border-stone-200 text-stone-800'
                }`}
              >
                <span>{s.emoji} {s.label}</span>
                {input.season === s.id && <Check className="w-5 h-5" />}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-lg font-bold text-stone-900">{t('qCropPref', lang)}</span>
          <button
            type="button"
            onClick={() => setInput((p) => ({ ...p, selectionMode: 'suggest' }))}
            className={`w-full min-h-[56px] px-4 rounded-2xl border-2 flex items-center justify-between font-bold ${
              input.selectionMode === 'suggest'
                ? 'bg-[#166534] text-white border-[#166534]'
                : 'bg-emerald-50 text-[#166534] border-emerald-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <span>{t('suggestForMe', lang)}</span>
            </span>
            {input.selectionMode === 'suggest' && <Check className="w-5 h-5" />}
          </button>

          <p className="text-sm font-semibold text-stone-600 pt-1">{t('chooseCropLabel', lang)}</p>
          <div className="grid grid-cols-3 gap-2">
            {CROPS.map((crop) => {
              const selected = input.selectionMode === 'choose' && input.chosenCropId === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() =>
                    setInput((p) => ({
                      ...p,
                      selectionMode: 'choose',
                      chosenCropId: crop.id,
                    }))
                  }
                  className={`min-h-[64px] p-2 rounded-xl border-2 flex flex-col items-center justify-center text-center transition-colors ${
                    selected
                      ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                      : 'bg-white border-stone-200 text-stone-800'
                  }`}
                >
                  <span className="text-2xl">{crop.emoji}</span>
                  <span className="text-xs font-bold mt-1 leading-tight">{crop.name[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <span className="block text-base font-bold text-stone-900">{t('qLimitation', lang)}</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'low_water', label: t('limLowWater', lang) },
                { id: 'low_budget', label: t('limLowBudget', lang) },
                { id: 'little_labour', label: t('limLittleLabour', lang) },
                { id: 'none', label: t('limNone', lang) },
              ] as Array<{ id: Limitation; label: string }>
            ).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setInput((p) => ({ ...p, limitation: l.id }))}
                className={`min-h-[52px] px-3 rounded-xl border-2 text-sm font-bold ${
                  input.limitation === l.id
                    ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                    : 'border-stone-200 text-stone-800'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setStep(3)}
            className="min-h-[56px] px-5 rounded-2xl border-2 border-stone-300 bg-white text-stone-800 font-bold"
          >
            {t('back', lang)}
          </button>
          <button
            type="button"
            onClick={() => setStep(5)}
            className="flex-1 min-h-[56px] rounded-2xl bg-[#166534] text-white text-base font-bold shadow-sm hover:bg-[#14532d]"
          >
            {t('seePlanBtn', lang)}
          </button>
        </div>
      </div>
    );
  }

  // Step 5: AI Suitability Analysis
  if (step === 5) {
    return (
      <div className="py-8 space-y-5 text-center">
        <div className="w-20 h-20 rounded-3xl bg-emerald-100 text-[#166534] mx-auto flex items-center justify-center animate-pulse">
          <Sprout className="w-11 h-11" />
        </div>
        <h1 className="text-2xl font-bold text-[#166534]">{t('analyzingTitle', lang)}</h1>
        <p className="text-base text-stone-600">{t('analyzingSub', lang)}</p>
        <div className="grid grid-cols-1 gap-3 text-left pt-2">
          <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center justify-between">
            <span className="font-bold text-stone-800">🌦️ {t('inputWeatherCard', lang)}</span>
            <span className="text-sm font-semibold text-[#166534]">{village.name[lang]}</span>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center justify-between">
            <span className="font-bold text-stone-800">🌱 {t('inputCropStageCard', lang)}</span>
            <span className="text-sm font-semibold text-[#166534]">{t(input.season, lang)}</span>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center justify-between">
            <span className="font-bold text-stone-800">💧 {t('inputResourceCard', lang)}</span>
            <span className="text-sm font-semibold text-[#166534] tabular-nums">
              {input.acres} {t('acresUnit', lang)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Step 6: Results (concise plan + expenses + save CTA; Crop Care lives in dedicated Crop Care screen)
  if (!activeRec) return null;
  const crop = activeRec.crop;
  const totalAcresCost = activeRec.totalCostPerAcre * input.acres;
  const costEntries = [
    { key: 'seed', label: t('costSeed', lang), amount: crop.costPerAcre.seed * input.acres },
    { key: 'fertilizer', label: t('costFertilizer', lang), amount: crop.costPerAcre.fertilizer * input.acres },
    { key: 'labour', label: t('costLabour', lang), amount: crop.costPerAcre.labour * input.acres },
    { key: 'irrigation', label: t('costIrrigation', lang), amount: crop.costPerAcre.irrigation * input.acres },
    { key: 'other', label: t('costOther', lang), amount: crop.costPerAcre.other * input.acres },
  ];
  const relatedSchemeList = SCHEMES.filter((s) => crop.relatedSchemes.includes(s.id));

  const CollapsibleCard: React.FC<{
    id: string;
    title: string;
    listenText: string;
    children: React.ReactNode;
  }> = ({ id, title, listenText, children }) => {
    const isOpen = Boolean(openSections[id]);
    return (
      <section className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-sm">
        <div className="p-4 flex items-center justify-between gap-2 bg-stone-50/70">
          <button
            type="button"
            onClick={() => toggleSection(id)}
            aria-expanded={isOpen}
            className="flex-1 flex items-center gap-2 text-left min-h-[44px]"
          >
            {isOpen ? (
              <ChevronUp className="w-5 h-5 text-stone-600 shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-stone-600 shrink-0" />
            )}
            <span className="text-base font-bold text-stone-900">{title}</span>
          </button>
          <ListenButton text={listenText} lang={lang} compact />
        </div>
        {isOpen && <div className="p-4 pt-2 border-t border-stone-100">{children}</div>}
      </section>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-[#166534]">{t('planResultTitle', lang)}</h1>
        <button
          type="button"
          onClick={() => setStep(4)}
          className="min-h-[44px] px-3 rounded-xl border border-stone-300 bg-white text-sm font-bold text-stone-700"
        >
          {t('back', lang)}
        </button>
      </div>

      {/* Honest AI vs Rule-based transparency banner */}
      {isAiPowered ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-3.5 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#166534]">
            <Cpu className="w-4 h-4" />
            <span>AI Crop Suitability Prediction (Gemini)</span>
          </div>
          {aiNotice && <p className="text-sm text-stone-800 leading-relaxed">{aiNotice}</p>}
        </div>
      ) : (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 space-y-1 text-amber-950">
          <div className="flex items-center gap-2 text-xs font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Offline / Local Agronomic Rule Estimate (Non-AI)</span>
          </div>
          {aiNotice && <p className="text-xs leading-relaxed">{aiNotice}</p>}
        </div>
      )}

      {/* Top 3 Recommended Crops */}
      <CollapsibleCard
        id="top3"
        title={t('top3Crops', lang)}
        listenText={recommendations
          .map(
            (r, idx) =>
              `${idx + 1}. ${r.crop.name[lang]}. ${r.reasons.map((rs) => rs[lang]).join(' ')}`
          )
          .join(' ')}
      >
        <div className="space-y-3">
          {recommendations.map((rec, idx) => {
            const isSelected = idx === selectedCropIdx;
            const badgeStyle =
              rec.suitability === 'best'
                ? 'bg-emerald-100 text-[#166534]'
                : rec.suitability === 'good'
                ? 'bg-amber-100 text-amber-900'
                : 'bg-red-100 text-red-900';
            const badgeText =
              rec.suitability === 'best'
                ? t('badgeBest', lang)
                : rec.suitability === 'good'
                ? t('badgeGood', lang)
                : t('badgeRisky', lang);

            return (
              <button
                key={rec.crop.id}
                type="button"
                onClick={() => setSelectedCropIdx(idx)}
                className={`w-full text-left rounded-2xl border-2 p-3.5 transition-colors ${
                  isSelected
                    ? 'border-[#166534] bg-emerald-50/60'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-3xl">{rec.crop.emoji}</span>
                    <div>
                      <div className="text-lg font-bold text-stone-900">{rec.crop.name[lang]}</div>
                      <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-md ${badgeStyle}`}>
                        {badgeText} · {rec.score}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="text-xs text-stone-500">{t('costPerAcreLabel', lang)}</div>
                    <div className="text-base font-bold text-stone-900">
                      ₹{rec.totalCostPerAcre.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
                {rec.reasons.length > 0 && (
                  <p className="mt-2 text-sm text-stone-700 leading-snug">{rec.reasons[0][lang]}</p>
                )}
              </button>
            );
          })}
        </div>
        <SourceFooter source={crop.source[lang]} lastReviewed={crop.lastReviewed} lang={lang} />
      </CollapsibleCard>

      {/* Estimated Cultivation Expenses */}
      <CollapsibleCard
        id="expenses"
        title={`${t('expenseSection', lang)} (${input.acres} ${t('acresUnit', lang)})`}
        listenText={`${t('totalCostLabel', lang)}: ₹${totalAcresCost}.`}
      >
        <div className="space-y-2.5">
          {costEntries.map((item) => {
            const pct = Math.round((item.amount / totalAcresCost) * 100);
            return (
              <div key={item.key}>
                <div className="flex justify-between text-sm font-semibold text-stone-800 mb-1">
                  <span>{item.label}</span>
                  <span className="tabular-nums">₹{item.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-stone-100 overflow-hidden">
                  <div className="h-full rounded-full bg-[#166534]" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
          <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-base font-bold text-[#166534]">
            <span>{t('totalCostLabel', lang)}</span>
            <span className="tabular-nums">₹{totalAcresCost.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </CollapsibleCard>

      {/* Practical Alternatives */}
      <CollapsibleCard
        id="alternatives"
        title={t('alternativesSection', lang)}
        listenText={activeRec.practicalAlternatives.map((a) => a[lang]).join('. ')}
      >
        <ul className="space-y-2 text-sm text-stone-800">
          {activeRec.practicalAlternatives.map((alt, i) => (
            <li key={i} className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-3 leading-relaxed">
              💡 {alt[lang]}
            </li>
          ))}
        </ul>
      </CollapsibleCard>

      {/* Schemes */}
      <CollapsibleCard
        id="schemes"
        title={t('schemesSection', lang)}
        listenText={relatedSchemeList.map((s) => `${s.name[lang]}: ${s.benefit[lang]}`).join('. ')}
      >
        <div className="space-y-2.5">
          {relatedSchemeList.map((sc) => (
            <div key={sc.id} className="rounded-xl border border-stone-200 p-3">
              <div className="font-bold text-stone-900">{sc.name[lang]}</div>
              <p className="text-sm text-stone-700 mt-0.5">{sc.benefit[lang]}</p>
            </div>
          ))}
          <button
            type="button"
            onClick={onOpenSchemes}
            className="w-full min-h-[48px] rounded-xl border border-[#166534] text-[#166534] font-bold text-sm"
          >
            {t('schemesTitle', lang)}
          </button>
        </div>
      </CollapsibleCard>

      <button
        type="button"
        disabled={saving}
        onClick={handleSaveCurrentPlan}
        className="w-full min-h-[60px] rounded-2xl bg-[#166534] hover:bg-[#14532d] text-white text-lg font-bold shadow-md flex items-center justify-center gap-2 transition-colors"
      >
        <Check className="w-6 h-6" />
        <span>
          {t('savePlan', lang)} ({crop.emoji} {crop.name[lang]})
        </span>
      </button>
    </div>
  );
};
