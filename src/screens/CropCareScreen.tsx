import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  CloudRain,
  Droplets,
  FlaskConical,
  Sprout,
} from 'lucide-react';
import type {
  FarmerProfile,
  Language,
  SavedCropPlan,
  VillageWeatherRecord,
} from '../types';
import { t } from '../data/translations';
import { CROPS } from '../data/crops';
import { ListenButton } from '../components/ListenButton';
import { SourceFooter } from '../components/SourceFooter';

interface CropCareScreenProps {
  lang: Language;
  profile: FarmerProfile;
  savedPlans: SavedCropPlan[];
  weather: VillageWeatherRecord | null;
  initialCropId?: string;
}

export const CropCareScreen: React.FC<CropCareScreenProps> = ({
  lang,
  profile,
  savedPlans,
  weather,
  initialCropId,
}) => {
  const defaultCropId = initialCropId || savedPlans[0]?.cropId || CROPS[0].id;
  const [selectedCropId, setSelectedCropId] = useState<string>(defaultCropId);
  const [activeTab, setActiveTab] = useState<'stages' | 'fertilizer' | 'irrigation' | 'sowing'>('stages');

  const crop = CROPS.find((c) => c.id === selectedCropId) ?? CROPS[0];
  const matchingPlan = savedPlans.find((p) => p.cropId === crop.id);

  // Tailor irrigation guidance to farmer's saved water & irrigation setup
  const waterConditionNote = (() => {
    if (profile.irrigationMethod === 'drip') {
      return lang === 'mr'
        ? 'तुमच्या शेतात ठिबक सिंचन आहे: दर २–३ दिवसांनी सकाळी थोड्या वेळासाठी ठिबक चालवा आणि पाण्यात विरघळणारी खते द्या.'
        : lang === 'hi'
        ? 'आपके खेत में ड्रिप सिंचाई है: हर 2–3 दिन में सुबह कम समय के लिए ड्रिप चलाएं।'
        : 'With Drip Irrigation on your farm: run shorter morning cycles every 2–3 days and apply water-soluble nutrients.';
    }
    if (profile.waterSource === 'rainfed' || profile.waterReliability === 'monsoon_only') {
      return lang === 'mr'
        ? 'कोरडवाहू / मर्यादित पाणी: उगवणीनंतर ३० दिवसांनी पालापाचोळ्याचे आच्छादन करा आणि पाणी साठवण्यासाठी सरी-वरंबा पद्धत वापरा.'
        : lang === 'hi'
        ? 'सीमित / वर्षा आधारित पानी: नमी बचाने के लिए मल्चिंग और मेड़-नाली पद्धति अपनाएं।'
        : 'Rain-fed / limited water: apply organic mulch 30 days after emergence and use broad-bed furrows to hold moisture.';
    }
    return lang === 'mr'
      ? 'पाटाने / तुषार सिंचन: एक सरी आड पाणी देऊन ३०% पाणी वाचवा आणि फुलोरा अवस्थेत पाण्याचा ताण पडू देऊ नका.'
      : lang === 'hi'
      ? 'खुली / स्प्रिंकलर सिंचाई: बारी-बारी नाली में पानी देकर 30% पानी बचाएं।'
      : 'Use alternate-furrow irrigation to save ~30% water and protect flowering & grain-filling stages from moisture stress.';
  })();

  // Tailor fertilizer advice with soil test info if saved
  const soilTestTailoring = profile.soilTestAvailable
    ? lang === 'mr'
      ? `माती तपासणी नोंद: pH (${profile.soilPh}) आणि नत्र (${profile.soilNitrogen}). नत्र कमी असल्यास युरिया दोन हप्त्यात विभागून द्या; जास्त असल्यास रासायनिक खत २०% कमी करा.`
      : lang === 'hi'
      ? `मिट्टी जांच डेटा: pH (${profile.soilPh}) और नाइट्रोजन (${profile.soilNitrogen})। कम नाइट्रोजन होने पर यूरिया दो हिस्सों में दें।`
      : `Soil test note: pH (${profile.soilPh}), Nitrogen (${profile.soilNitrogen}). Split nitrogen doses if low; trim chemical dose by 20% if high.`
    : lang === 'mr'
    ? 'माती तपासणी केली नसल्यास संतुलित खत मात्रेसोबत एकरी २ टन चांगले कुजलेले शेणखत नक्की वापरा.'
    : lang === 'hi'
    ? 'मिट्टी जांच न होने पर संतुलित खाद के साथ प्रति एकड़ 2 टन सड़ी गोबर खाद जरूर डालें।'
    : 'No soil test recorded: pair balanced basal fertilizer with 2 tonnes/acre well-rotted FYM.';

  const speakContent = `${crop.name[lang]}. ${crop.sowingWindow[lang]}. ${crop.fertilizerGuide[lang]}. ${crop.irrigationGuide[lang]}. ${waterConditionNote}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900">{t('cropCareTitle', lang)}</h1>
        <ListenButton text={speakContent} lang={lang} compact />
      </div>

      {savedPlans.length === 0 && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm font-semibold text-amber-950">
          {t('careNoSavedPlanHint', lang)}
        </div>
      )}

      {/* Crop Switcher */}
      <div className="rounded-2xl bg-white border border-stone-200 p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#166534]">
            {matchingPlan
              ? `${crop.emoji} ${crop.name[lang]} · ${matchingPlan.acres} ${t('acresUnit', lang)}`
              : `${crop.emoji} ${crop.name[lang]}`}
          </span>
          <span className="text-xs text-stone-500">
            {crop.durationDays} {t('daysUnit', lang)}
          </span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {CROPS.map((c) => {
            const isPlanCrop = savedPlans.some((p) => p.cropId === c.id);
            const selected = c.id === crop.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCropId(c.id)}
                className={`min-h-[44px] px-3 rounded-xl border-2 text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  selected
                    ? 'bg-[#166534] text-white border-[#166534]'
                    : isPlanCrop
                    ? 'bg-emerald-50 text-[#166534] border-emerald-300'
                    : 'bg-stone-50 text-stone-700 border-stone-200'
                }`}
              >
                <span>{c.emoji}</span>
                <span>{c.name[lang]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Care Sub-Tabs */}
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            { id: 'stages', label: t('careStageGuide', lang), icon: <CalendarCheck className="w-4 h-4" /> },
            { id: 'fertilizer', label: t('careFertilizer', lang), icon: <FlaskConical className="w-4 h-4" /> },
            { id: 'irrigation', label: t('careIrrigation', lang), icon: <Droplets className="w-4 h-4" /> },
            { id: 'sowing', label: t('careSowingHarvest', lang), icon: <Sprout className="w-4 h-4" /> },
          ] as const
        ).map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setActiveTab(tb.id)}
            className={`min-h-[50px] px-3 rounded-xl border-2 text-xs font-bold flex items-center gap-2 ${
              activeTab === tb.id
                ? 'bg-[#166534] text-white border-[#166534]'
                : 'bg-white text-stone-800 border-stone-200'
            }`}
          >
            {tb.icon}
            <span className="text-left leading-tight">{tb.label}</span>
          </button>
        ))}
      </div>

      {/* Active Care Detail Card */}
      {activeTab === 'stages' && (
        <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3 shadow-sm">
          <h2 className="text-lg font-bold text-[#166534]">{t('careStageGuide', lang)}</h2>
          <div className="space-y-2.5">
            {crop.stages.map((st) => (
              <div key={st.id} className="rounded-xl border border-stone-200 bg-[#FBF9F2] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[#166534]">{st.stageName[lang]}</span>
                  <span className="text-xs font-bold text-stone-600 tabular-nums">
                    {st.dayStart}–{st.dayEnd} {t('daysUnit', lang)}
                  </span>
                </div>
                <p className="text-sm text-stone-800 mt-1 leading-relaxed">{st.task[lang]}</p>
                <p className="text-xs font-semibold text-stone-600 mt-1">📌 {st.quantityNote[lang]}</p>
              </div>
            ))}
          </div>
          <SourceFooter source={crop.source[lang]} lastReviewed={crop.lastReviewed} lang={lang} />
        </section>
      )}

      {activeTab === 'fertilizer' && (
        <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3 shadow-sm">
          <h2 className="text-lg font-bold text-[#166534]">{t('careFertilizer', lang)}</h2>
          <p className="text-base text-stone-800 leading-relaxed">{crop.fertilizerGuide[lang]}</p>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm font-semibold text-stone-800">
            🧪 {soilTestTailoring}
          </div>
          <div className="space-y-2 pt-1">
            {crop.stages
              .filter((st) => st.quantityNote.en.toLowerCase().includes('urea') || st.quantityNote.en.toLowerCase().includes('spray') || st.dayStart <= 45)
              .map((st) => (
                <div key={st.id} className="rounded-xl bg-[#FBF9F2] border border-stone-200 p-3 text-sm">
                  <div className="font-bold text-[#166534]">
                    {st.stageName[lang]} ({st.dayStart}–{st.dayEnd} {t('daysUnit', lang)})
                  </div>
                  <div className="text-stone-700 mt-0.5">{st.quantityNote[lang]}</div>
                </div>
              ))}
          </div>
          <SourceFooter source={crop.source[lang]} lastReviewed={crop.lastReviewed} lang={lang} />
        </section>
      )}

      {activeTab === 'irrigation' && (
        <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3 shadow-sm">
          <h2 className="text-lg font-bold text-[#166534]">{t('careIrrigation', lang)}</h2>
          <p className="text-base text-stone-800 leading-relaxed">{crop.irrigationGuide[lang]}</p>
          <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-sm font-semibold text-sky-950 flex items-start gap-2.5">
            <Droplets className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
            <span>{waterConditionNote}</span>
          </div>
          <SourceFooter source={crop.source[lang]} lastReviewed={crop.lastReviewed} lang={lang} />
        </section>
      )}

      {activeTab === 'sowing' && (
        <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3 shadow-sm">
          <h2 className="text-lg font-bold text-[#166534]">{t('careSowingHarvest', lang)}</h2>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-base font-bold text-[#166534]">
            📅 {crop.sowingWindow[lang]}
          </div>
          <p className="text-base text-stone-800 leading-relaxed">{crop.landPrep[lang]}</p>
          {crop.stages[crop.stages.length - 1] && (
            <div className="rounded-xl bg-[#FBF9F2] border border-stone-200 p-3">
              <div className="text-sm font-bold text-stone-900">
                🌾 {crop.stages[crop.stages.length - 1].stageName[lang]}
              </div>
              <p className="text-sm text-stone-800 mt-1">
                {crop.stages[crop.stages.length - 1].task[lang]}
              </p>
            </div>
          )}
          <SourceFooter source={crop.source[lang]} lastReviewed={crop.lastReviewed} lang={lang} />
        </section>
      )}

      {/* Weather-Based Precautions Card */}
      <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-2.5 shadow-sm">
        <div className="flex items-center gap-2 text-base font-bold text-stone-900">
          <CloudRain className="w-5 h-5 text-sky-700" />
          <h2>{t('careWeatherPrecaution', lang)}</h2>
        </div>
        {weather ? (
          <div className="space-y-2">
            {weather.alert.level !== 'none' && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 text-sm font-bold text-amber-950 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{weather.alert.message[lang]}</span>
              </div>
            )}
            {weather.guidance.map((g, idx) => (
              <p key={idx} className="rounded-xl bg-[#FBF9F2] border border-stone-200 p-3 text-sm text-stone-800">
                • {g[lang]}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-600">{t('weatherOnlineRequiredNotice', lang)}</p>
        )}
      </section>
    </div>
  );
};
