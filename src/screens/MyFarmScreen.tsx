import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  Lock,
  LogOut,
  MapPin,
  Plus,
  ShieldCheck,
  Sprout,
  Trash2,
} from 'lucide-react';
import type {
  FarmerExperience,
  FarmerGoal,
  FarmerProfile,
  IrrigationMethod,
  LandCondition,
  Language,
  SavedCropPlan,
  SoilLevel,
  SoilType,
  WaterReliability,
  WaterSource,
} from '../types';
import { t } from '../data/translations';
import { DISTRICTS, STATES, findVillage } from '../data/districts';
import { CROPS } from '../data/crops';
import { correctVillageApi } from '../services/apiClient';
import { ListenButton } from '../components/ListenButton';

interface MyFarmScreenProps {
  lang: Language;
  isOnline: boolean;
  onChangeLang: (lang: Language) => void;
  profile: FarmerProfile;
  plans: SavedCropPlan[];
  onSaveProfile: (profile: FarmerProfile) => Promise<void>;
  onVillageCorrected: (updated: FarmerProfile) => Promise<void>;
  onDeletePlan: (planId: string) => void;
  onStartWizard: () => void;
  onOpenCropCare: (cropId: string) => void;
  onOpenCalendar: () => void;
  onLogout: () => Promise<void>;
  onDeleteAllData: () => Promise<void>;
}

export const MyFarmScreen: React.FC<MyFarmScreenProps> = ({
  lang,
  isOnline,
  onChangeLang,
  profile,
  plans,
  onSaveProfile,
  onVillageCorrected,
  onDeletePlan,
  onStartWizard,
  onOpenCropCare,
  onOpenCalendar,
  onLogout,
  onDeleteAllData,
}) => {
  const [tab, setTab] = useState<'profile' | 'plans'>('profile');
  const [draft, setDraft] = useState<FarmerProfile>(profile);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  // Controlled Village Correction Modal
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [corrDistrictId, setCorrDistrictId] = useState(profile.districtId);
  const [corrTalukaId, setCorrTalukaId] = useState(profile.talukaId);
  const [corrVillageId, setCorrVillageId] = useState(profile.villageId);
  const [corrReason, setCorrReason] = useState('');
  const [corrPin, setCorrPin] = useState('');
  const [corrError, setCorrError] = useState<string | null>(null);
  const [corrLoading, setCorrLoading] = useState(false);

  const { state, district, taluka, village } = findVillage(
    profile.districtId,
    profile.villageId,
    profile.talukaId
  );

  const corrDistrict = DISTRICTS.find((d) => d.id === corrDistrictId) ?? DISTRICTS[0];
  const corrTaluka =
    corrDistrict.talukas.find((tk) => tk.id === corrTalukaId) ?? corrDistrict.talukas[0];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    // Preserve locked village fields strictly
    await onSaveProfile({
      ...draft,
      stateId: profile.stateId,
      districtId: profile.districtId,
      talukaId: profile.talukaId,
      villageId: profile.villageId,
      villageLocked: true,
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2500);
  };

  const togglePreferredCrop = (cropId: string) => {
    const current = draft.preferredCrops ?? [];
    const next = current.includes(cropId)
      ? current.filter((c) => c !== cropId)
      : [...current, cropId];
    setDraft((p) => ({ ...p, preferredCrops: next }));
  };

  const handleVillageCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCorrError(null);
    setCorrLoading(true);
    try {
      const updated = await correctVillageApi({
        pin: corrPin,
        stateId: 'maharashtra',
        districtId: corrDistrictId,
        talukaId: corrTalukaId,
        villageId: corrVillageId,
        reason: corrReason.trim(),
      });
      await onVillageCorrected(updated);
      setDraft(updated);
      setCorrectionOpen(false);
      setCorrPin('');
      setCorrReason('');
    } catch (err) {
      setCorrError(err instanceof Error ? err.message : 'Village correction failed');
    } finally {
      setCorrLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900">{t('myFarmTitle', lang)}</h1>
        <ListenButton
          text={`${profile.name}. ${village.name[lang]}, ${taluka.name[lang]}, ${district.name[lang]}. ${profile.acres} ${t('acresUnit', lang)}.`}
          lang={lang}
          compact
        />
      </div>

      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`min-h-[50px] rounded-2xl border-2 font-bold ${
            tab === 'profile'
              ? 'bg-[#166534] text-white border-[#166534]'
              : 'bg-white text-stone-800 border-stone-200'
          }`}
        >
          {t('farmDetailsTab', lang)}
        </button>
        <button
          type="button"
          onClick={() => setTab('plans')}
          className={`min-h-[50px] rounded-2xl border-2 font-bold ${
            tab === 'plans'
              ? 'bg-[#166534] text-white border-[#166534]'
              : 'bg-white text-stone-800 border-stone-200'
          }`}
        >
          {t('savedPlansTab', lang)} ({plans.length})
        </button>
      </div>

      {tab === 'plans' ? (
        <div className="space-y-3">
          <button
            type="button"
            onClick={onStartWizard}
            className="w-full min-h-[54px] rounded-2xl bg-[#166534] text-white font-bold flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>{t('createNewPlan', lang)}</span>
          </button>

          {plans.length === 0 ? (
            <div className="rounded-2xl bg-white border border-stone-200 p-6 text-center space-y-3">
              <div className="text-4xl">🌾</div>
              <p className="text-base text-stone-700">{t('emptyMyCrops', lang)}</p>
            </div>
          ) : (
            plans.map((plan) => {
              const crop = CROPS.find((c) => c.id === plan.cropId) ?? CROPS[0];
              return (
                <article
                  key={plan.id}
                  className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{crop.emoji}</span>
                      <div>
                        <h2 className="text-lg font-bold text-stone-900">{crop.name[lang]}</h2>
                        <p className="text-sm text-stone-600">
                          {plan.acres} {t('acresUnit', lang)} · {t(plan.season, lang)} · 📅 {plan.sowingDateISO}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeletePlan(plan.id)}
                      aria-label={t('deletePlan', lang)}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-red-50 text-red-700 flex items-center justify-center"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm bg-[#FBF9F2] rounded-xl p-3 border border-stone-200">
                    <div>
                      <div className="text-xs text-stone-500">{t('totalCostLabel', lang)}</div>
                      <div className="font-bold tabular-nums">₹{plan.totalCost.toLocaleString('en-IN')}</div>
                    </div>
                    <div>
                      <div className="text-xs text-stone-500">{t('incomeLabel', lang)}</div>
                      <div className="font-bold text-[#166534] tabular-nums">
                        ₹{plan.expectedIncomeRange[0].toLocaleString('en-IN')}–{plan.expectedIncomeRange[1].toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCropCare(crop.id)}
                      className="min-h-[48px] rounded-xl bg-emerald-50 border border-emerald-300 text-[#166534] font-bold text-sm flex items-center justify-center gap-1.5"
                    >
                      <Sprout className="w-4 h-4" />
                      <span>{t('secCropCare', lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenCalendar}
                      className="min-h-[48px] rounded-xl bg-[#166534] text-white font-bold text-sm flex items-center justify-center gap-1.5"
                    >
                      <CalendarDays className="w-4 h-4" />
                      <span>{t('secCalendar', lang)}</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      ) : (
        <>
          {/* Locked Village Display Card */}
          <section className="rounded-2xl bg-emerald-50 border border-emerald-300 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#166534] font-bold text-base">
                <Lock className="w-5 h-5 shrink-0" />
                <span>{t('lockedVillageLabel', lang)}</span>
              </div>
              <MapPin className="w-5 h-5 text-[#166534]" />
            </div>
            <div className="rounded-xl bg-white border border-emerald-200 p-3 text-base font-bold text-stone-900">
              {village.name[lang]} · {taluka.name[lang]} · {district.name[lang]}, {state.name[lang]}
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">{t('villageLockBanner', lang)}</p>
            <button
              type="button"
              disabled={!isOnline}
              onClick={() => {
                setCorrDistrictId(profile.districtId);
                setCorrTalukaId(profile.talukaId);
                setCorrVillageId(profile.villageId);
                setCorrError(null);
                setCorrectionOpen(true);
              }}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#166534] bg-white text-[#166534] text-sm font-bold disabled:opacity-50"
            >
              {t('correctVillageBtn', lang)}
            </button>
          </section>

          {/* Editable Personal & Farm Details (NO Village Dropdown Here!) */}
          <form
            onSubmit={handleSave}
            className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3.5"
          >
            <div>
              <label htmlFor="prof-name" className="block text-sm font-bold text-stone-700 mb-1">
                {t('farmerNameLabel', lang).replace('(पर्यायी)', '').replace('(वैकल्पिक)', '').replace('(optional)', '')}
              </label>
              <input
                id="prof-name"
                type="text"
                value={draft.name}
                onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                className="w-full min-h-[48px] rounded-xl border border-stone-300 px-3 text-base font-semibold bg-[#FBF9F2]"
              />
            </div>

            {profile.phone && (
              <div className="text-sm text-stone-600 font-semibold">
                📱 {profile.phone}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="prof-acres" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('qAcres', lang)}
                </label>
                <input
                  id="prof-acres"
                  type="number"
                  min={0.5}
                  max={50}
                  step={0.5}
                  value={draft.acres}
                  onChange={(e) => setDraft((p) => ({ ...p, acres: Number(e.target.value) || 1 }))}
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-3 text-base font-bold bg-[#FBF9F2]"
                />
              </div>

              <div>
                <label htmlFor="prof-exp" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('qExperience', lang)}
                </label>
                <select
                  id="prof-exp"
                  value={draft.experience}
                  onChange={(e) => setDraft((p) => ({ ...p, experience: e.target.value as FarmerExperience }))}
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2 text-sm font-bold bg-white"
                >
                  <option value="first_time">{t('expFirstTime', lang)}</option>
                  <option value="1_5_years">{t('exp1to5', lang)}</option>
                  <option value="5_plus_years">{t('exp5plus', lang)}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="prof-soil" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('qSoilType', lang)}
                </label>
                <select
                  id="prof-soil"
                  value={draft.soilType}
                  onChange={(e) => setDraft((p) => ({ ...p, soilType: e.target.value as SoilType }))}
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2 text-sm font-bold bg-white"
                >
                  <option value="black">{t('soilBlack', lang)}</option>
                  <option value="red">{t('soilRed', lang)}</option>
                  <option value="sandy">{t('soilSandy', lang)}</option>
                  <option value="loamy">{t('soilLoamy', lang)}</option>
                </select>
              </div>

              <div>
                <label htmlFor="prof-water" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('qWaterSource', lang)}
                </label>
                <select
                  id="prof-water"
                  value={draft.waterSource}
                  onChange={(e) => setDraft((p) => ({ ...p, waterSource: e.target.value as WaterSource }))}
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2 text-sm font-bold bg-white"
                >
                  <option value="well">{t('wsWell', lang)}</option>
                  <option value="borewell">{t('wsBorewell', lang)}</option>
                  <option value="canal">{t('wsCanal', lang)}</option>
                  <option value="river">{t('wsRiver', lang)}</option>
                  <option value="rainfed">{t('wsRainfed', lang)}</option>
                </select>
              </div>

              <div>
                <label htmlFor="prof-water-rel" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('qWaterRel', lang)}
                </label>
                <select
                  id="prof-water-rel"
                  value={draft.waterReliability ?? 'till_winter'}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, waterReliability: e.target.value as WaterReliability }))
                  }
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2 text-sm font-bold bg-white"
                >
                  <option value="all_year">{t('wrAllYear', lang)}</option>
                  <option value="till_winter">{t('wrWinter', lang)}</option>
                  <option value="monsoon_only">{t('wrMonsoon', lang)}</option>
                </select>
              </div>

              <div>
                <label htmlFor="prof-irr" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('qIrrigation', lang)}
                </label>
                <select
                  id="prof-irr"
                  value={draft.irrigationMethod ?? 'flood'}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, irrigationMethod: e.target.value as IrrigationMethod }))
                  }
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2 text-sm font-bold bg-white"
                >
                  <option value="drip">{t('irDrip', lang)}</option>
                  <option value="sprinkler">{t('irSprinkler', lang)}</option>
                  <option value="flood">{t('irFlood', lang)}</option>
                  <option value="none">{t('irNone', lang)}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="prof-land" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('qLandCond', lang)}
                </label>
                <select
                  id="prof-land"
                  value={draft.landCondition ?? 'flat'}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, landCondition: e.target.value as LandCondition }))
                  }
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2 text-sm font-bold bg-white"
                >
                  <option value="flat">{t('condFlat', lang)}</option>
                  <option value="sloping">{t('condSloping', lang)}</option>
                  <option value="low_lying">{t('condLowLying', lang)}</option>
                </select>
              </div>
              <div>
                <label htmlFor="prof-goal" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('qGoal', lang)}
                </label>
                <select
                  id="prof-goal"
                  value={draft.goal}
                  onChange={(e) => setDraft((p) => ({ ...p, goal: e.target.value as FarmerGoal }))}
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2 text-sm font-bold bg-white"
                >
                  <option value="more_income">{t('goalIncome', lang)}</option>
                  <option value="save_water">{t('goalWater', lang)}</option>
                  <option value="low_cost">{t('goalLowCost', lang)}</option>
                  <option value="family_food">{t('goalFood', lang)}</option>
                </select>
              </div>
            </div>

            {/* Optional Soil Test Details */}
            <div className="rounded-xl bg-[#FBF9F2] border border-stone-200 p-3 space-y-2">
              <label className="flex items-center justify-between text-sm font-bold text-stone-800">
                <span>{t('qSoilTest', lang)}</span>
                <input
                  type="checkbox"
                  checked={Boolean(draft.soilTestAvailable)}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, soilTestAvailable: e.target.checked }))
                  }
                  className="w-5 h-5 accent-[#166534]"
                />
              </label>
              {draft.soilTestAvailable && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <select
                    aria-label={t('qPh', lang)}
                    value={draft.soilPh ?? 'medium'}
                    onChange={(e) => setDraft((p) => ({ ...p, soilPh: e.target.value as SoilLevel }))}
                    className="min-h-[44px] rounded-xl border border-stone-300 px-2 text-xs font-bold bg-white"
                  >
                    <option value="low">pH: {t('lvlLow', lang)}</option>
                    <option value="medium">pH: {t('lvlMedium', lang)}</option>
                    <option value="high">pH: {t('lvlHigh', lang)}</option>
                  </select>
                  <select
                    aria-label={t('qNitrogen', lang)}
                    value={draft.soilNitrogen ?? 'medium'}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, soilNitrogen: e.target.value as SoilLevel }))
                    }
                    className="min-h-[44px] rounded-xl border border-stone-300 px-2 text-xs font-bold bg-white"
                  >
                    <option value="low">N: {t('lvlLow', lang)}</option>
                    <option value="medium">N: {t('lvlMedium', lang)}</option>
                    <option value="high">N: {t('lvlHigh', lang)}</option>
                  </select>
                </div>
              )}
            </div>

            {/* Crop Preferences */}
            <div>
              <span className="block text-sm font-bold text-stone-700 mb-1.5">
                {t('cropPreferencesLabel', lang)}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CROPS.slice(0, 8).map((c) => {
                  const active = (draft.preferredCrops ?? []).includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => togglePreferredCrop(c.id)}
                      className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold ${
                        active
                          ? 'bg-[#166534] text-white border-[#166534]'
                          : 'bg-stone-50 text-stone-800 border-stone-300'
                      }`}
                    >
                      {c.emoji} {c.name[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            {savedToast && (
              <div className="rounded-xl bg-emerald-100 text-[#166534] px-3 py-2 text-sm font-bold flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{t('profileSavedToast', lang)}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[56px] rounded-2xl bg-[#166534] text-white text-base font-bold"
            >
              {t('saveProfileBtn', lang)}
            </button>
          </form>

          {/* Language Selector */}
          <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-2.5">
            <h2 className="text-base font-bold text-stone-900">{t('languageSetting', lang)}</h2>
            <div className="grid grid-cols-3 gap-2">
              {(['mr', 'hi', 'en'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`min-h-[48px] rounded-xl border-2 font-bold ${
                    lang === code
                      ? 'bg-[#166534] text-white border-[#166534]'
                      : 'bg-white text-stone-800 border-stone-200'
                  }`}
                >
                  {code === 'mr' ? 'मराठी' : code === 'hi' ? 'हिंदी' : 'English'}
                </button>
              ))}
            </div>
          </section>

          {/* Consent, Logout, Delete */}
          <section className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4 flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-[#166534] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-[#166534]">{t('consentStatusLabel', lang)}</h2>
              <p className="text-sm text-stone-800 mt-0.5">{t('consentAgreedText', lang)}</p>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[54px] rounded-2xl border-2 border-stone-300 bg-white text-stone-800 text-sm font-bold flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('logoutBtn', lang)}</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="min-h-[54px] rounded-2xl border-2 border-red-300 bg-red-50 text-red-900 text-sm font-bold flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t('deleteAllDataBtn', lang)}</span>
            </button>
          </div>
        </>
      )}

      {/* Controlled Village Correction Modal */}
      {correctionOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleVillageCorrectionSubmit}
            className="w-full max-w-sm rounded-3xl bg-[#FBF9F2] border border-stone-200 p-5 shadow-xl space-y-3"
          >
            <h3 className="text-lg font-bold text-stone-900">{t('correctVillageTitle', lang)}</h3>
            {corrError && (
              <p className="text-sm font-bold text-red-800 bg-red-50 border border-red-200 rounded-xl p-2.5">
                {corrError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-2">
              <select
                value="maharashtra"
                disabled
                aria-label={t('qState', lang)}
                className="min-h-[44px] rounded-xl border border-stone-300 bg-stone-100 px-2 text-xs font-bold"
              >
                {STATES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name[lang]}
                  </option>
                ))}
              </select>

              <select
                value={corrDistrictId}
                aria-label={t('qDistrict', lang)}
                onChange={(e) => {
                  const d = DISTRICTS.find((x) => x.id === e.target.value) ?? DISTRICTS[0];
                  setCorrDistrictId(d.id);
                  setCorrTalukaId(d.talukas[0].id);
                  setCorrVillageId(d.talukas[0].villages[0].id);
                }}
                className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-2 text-xs font-bold"
              >
                {DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name[lang]}
                  </option>
                ))}
              </select>

              <select
                value={corrTalukaId}
                aria-label={t('qTaluka', lang)}
                onChange={(e) => {
                  const tk = corrDistrict.talukas.find((x) => x.id === e.target.value) ?? corrDistrict.talukas[0];
                  setCorrTalukaId(tk.id);
                  setCorrVillageId(tk.villages[0].id);
                }}
                className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-2 text-xs font-bold"
              >
                {corrDistrict.talukas.map((tk) => (
                  <option key={tk.id} value={tk.id}>
                    {tk.name[lang]}
                  </option>
                ))}
              </select>

              <select
                value={corrVillageId}
                aria-label={t('qVillage', lang)}
                onChange={(e) => setCorrVillageId(e.target.value)}
                className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-2 text-xs font-bold"
              >
                {corrTaluka.villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="corr-reason" className="block text-xs font-bold text-stone-700 mb-1">
                {t('correctVillageReason', lang)}
              </label>
              <input
                id="corr-reason"
                type="text"
                value={corrReason}
                onChange={(e) => setCorrReason(e.target.value)}
                required
                minLength={5}
                className="w-full min-h-[44px] rounded-xl border border-stone-300 px-3 text-sm bg-white"
              />
            </div>

            <div>
              <label htmlFor="corr-pin" className="block text-xs font-bold text-stone-700 mb-1">
                {t('pinLabel', lang)}
              </label>
              <input
                id="corr-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={corrPin}
                onChange={(e) => setCorrPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                required
                className="w-full min-h-[48px] rounded-xl border border-stone-300 px-3 text-xl font-bold tracking-[0.35em] bg-white"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCorrectionOpen(false)}
                className="flex-1 min-h-[48px] rounded-xl border border-stone-300 bg-white font-bold text-sm"
              >
                {t('cancelBtn', lang)}
              </button>
              <button
                type="submit"
                disabled={corrLoading}
                className="flex-1 min-h-[48px] rounded-xl bg-[#166534] text-white font-bold text-sm"
              >
                {corrLoading ? '…' : t('confirmCorrectionBtn', lang)}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete All Confirmation Modal */}
      {confirmDeleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#FBF9F2] border border-stone-200 p-6 shadow-xl space-y-4">
            <h3 className="text-xl font-bold text-red-900">{t('deleteConfirmTitle', lang)}</h3>
            <p className="text-base text-stone-800 leading-relaxed">{t('deleteConfirmDesc', lang)}</p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="flex-1 min-h-[52px] rounded-2xl border-2 border-stone-300 bg-white font-bold text-stone-800"
              >
                {t('cancelBtn', lang)}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmDeleteOpen(false);
                  await onDeleteAllData();
                }}
                className="flex-1 min-h-[52px] rounded-2xl bg-red-700 text-white font-bold"
              >
                {t('confirmDeleteBtn', lang)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
