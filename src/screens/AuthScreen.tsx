import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
  UserPlus,
  WifiOff,
} from 'lucide-react';
import type { FarmerGender, Language, SoilType, WaterSource } from '../types';
import { t } from '../data/translations';
import { DISTRICTS, STATES } from '../data/districts';
import {
  isValidFourDigitPin,
  isValidIndianPhone,
  normalizeIndianPhone,
} from '../utils/authValidation';
import {
  AuthResponsePayload,
  fetchRecoveryQuestionApi,
  loginFarmerApi,
  recoverPinApi,
  registerFarmerApi,
} from '../services/apiClient';
import { ListenButton } from '../components/ListenButton';

interface AuthScreenProps {
  lang: Language;
  isOnline: boolean;
  onSelectLang: (lang: Language) => void;
  onAuthenticated: (data: AuthResponsePayload) => Promise<void>;
}

const RECOVERY_QUESTIONS: Record<Language, string[]> = {
  mr: [
    'तुमच्या आईच्या गावाचे नाव काय?',
    'तुमचे आवडते पीक कोणते?',
    'तुमच्या जन्माचे वर्ष कोणते?',
  ],
  hi: [
    'आपकी माँ के गांव का नाम क्या है?',
    'आपकी पसंदीदा फसल कौन सी है?',
    'आपका जन्म वर्ष क्या है?',
  ],
  en: [
    "What is your mother's village name?",
    'What is your favourite crop?',
    'What is your birth year?',
  ],
};

export const AuthScreen: React.FC<AuthScreenProps> = ({
  lang,
  isOnline,
  onSelectLang,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Login state
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPin, setLoginPin] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regGender, setRegGender] = useState<FarmerGender | null>(null);
  const [regPhone, setRegPhone] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regConfirmPin, setRegConfirmPin] = useState('');
  const [stateId] = useState<'maharashtra'>('maharashtra');
  const [districtId, setDistrictId] = useState(DISTRICTS[0].id);
  const [talukaId, setTalukaId] = useState(DISTRICTS[0].talukas[0].id);
  const [villageId, setVillageId] = useState(DISTRICTS[0].talukas[0].villages[0].id);
  const [acres, setAcres] = useState(2);
  const [soilType, setSoilType] = useState<SoilType>('black');
  const [waterSource, setWaterSource] = useState<WaterSource>('well');
  const [recQIdx, setRecQIdx] = useState(0);
  const [recAnswer, setRecAnswer] = useState('');

  // Recovery state
  const [recPhone, setRecPhone] = useState('');
  const [fetchedQuestion, setFetchedQuestion] = useState<string | null>(null);
  const [recVerifyAnswer, setRecVerifyAnswer] = useState('');
  const [recNewPin, setRecNewPin] = useState('');

  const selectedDistrict = DISTRICTS.find((d) => d.id === districtId) ?? DISTRICTS[0];
  const selectedTaluka =
    selectedDistrict.talukas.find((tk) => tk.id === talukaId) ?? selectedDistrict.talukas[0];

  const handleDistrictChange = (newDistId: string) => {
    const d = DISTRICTS.find((x) => x.id === newDistId) ?? DISTRICTS[0];
    const tk = d.talukas[0];
    setDistrictId(d.id);
    setTalukaId(tk.id);
    setVillageId(tk.villages[0].id);
  };

  const handleTalukaChange = (newTalukaId: string) => {
    const tk =
      selectedDistrict.talukas.find((x) => x.id === newTalukaId) ?? selectedDistrict.talukas[0];
    setTalukaId(tk.id);
    setVillageId(tk.villages[0].id);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const phone = normalizeIndianPhone(loginPhone);
    if (!isValidIndianPhone(phone)) {
      setErrorMsg(
        lang === 'mr'
          ? 'कृपया वैध १० अंकी मोबाईल नंबर टाका.'
          : lang === 'hi'
          ? 'कृपया सही 10 अंकों का मोबाइल नंबर डालें।'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }
    if (!isValidFourDigitPin(loginPin)) {
      setErrorMsg(
        lang === 'mr'
          ? 'पिन बरोबर ४ अंकांचा असावा.'
          : lang === 'hi'
          ? 'पिन ठीक 4 अंकों का होना चाहिए।'
          : 'PIN must be exactly 4 digits.'
      );
      return;
    }

    setLoading(true);
    try {
      const data = await loginFarmerApi(phone, loginPin);
      await onAuthenticated(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const phone = normalizeIndianPhone(regPhone);

    if (regName.trim().length < 2) {
      setErrorMsg(
        lang === 'mr'
          ? 'कृपया तुमचे नाव लिहा.'
          : lang === 'hi'
          ? 'कृपया अपना नाम लिखें।'
          : 'Please enter your name.'
      );
      return;
    }
    if (!regGender) {
      setErrorMsg(
        lang === 'mr'
          ? 'कृपया लिंग निवडा (पुरुष किंवा महिला).'
          : lang === 'hi'
          ? 'कृपया लिंग चुनें (पुरुष या महिला)।'
          : 'Please select Male or Female.'
      );
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setErrorMsg(
        lang === 'mr'
          ? 'कृपया वैध १० अंकी मोबाईल नंबर टाका.'
          : lang === 'hi'
          ? 'कृपया सही 10 अंकों का मोबाइल नंबर डालें।'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }
    if (!isValidFourDigitPin(regPin)) {
      setErrorMsg(
        lang === 'mr'
          ? 'कृपया ४ अंकी पिन निवडा.'
          : lang === 'hi'
          ? 'कृपया 4 अंकों का पिन चुनें।'
          : 'Please choose a 4-digit PIN.'
      );
      return;
    }
    if (regPin !== regConfirmPin) {
      setErrorMsg(
        lang === 'mr'
          ? 'दोन्ही पिन जुळत नाहीत.'
          : lang === 'hi'
          ? 'दोनों पिन मेल नहीं खाते।'
          : 'Both PIN entries do not match.'
      );
      return;
    }
    if (recAnswer.trim().length < 2) {
      setErrorMsg(
        lang === 'mr'
          ? 'पिन विसरल्यास ओळख प्रश्नाचे उत्तर लिहा.'
          : lang === 'hi'
          ? 'कृपया रिकवरी प्रश्न का उत्तर लिखें।'
          : 'Please enter a recovery answer.'
      );
      return;
    }

    setLoading(true);
    try {
      const data = await registerFarmerApi({
        name: regName.trim(),
        gender: regGender,
        phone,
        pin: regPin,
        stateId,
        districtId,
        talukaId,
        villageId,
        recoveryQuestion: RECOVERY_QUESTIONS[lang][recQIdx],
        recoveryAnswer: recAnswer.trim(),
        acres,
        soilType,
        waterSource,
        lang,
      });
      await onAuthenticated(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFindRecoveryQuestion = async () => {
    setErrorMsg(null);
    const phone = normalizeIndianPhone(recPhone);
    if (!isValidIndianPhone(phone)) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const q = await fetchRecoveryQuestionApi(phone);
      setFetchedQuestion(q);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Account not found');
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const phone = normalizeIndianPhone(recPhone);
    if (!isValidFourDigitPin(recNewPin)) {
      setErrorMsg('New PIN must be 4 digits.');
      return;
    }
    setLoading(true);
    try {
      const data = await recoverPinApi({
        phone,
        recoveryAnswer: recVerifyAnswer.trim(),
        newPin: recNewPin,
      });
      await onAuthenticated(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'PIN recovery failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#FBF9F2] text-stone-900 flex justify-center">
      <div className="w-full max-w-[420px] min-h-dvh flex flex-col px-6 pt-4 pb-10">
        {/* Minimal inline language switcher */}
        <div className="flex items-center justify-end gap-1">
          {(['mr', 'hi', 'en'] as Language[]).map((code, idx) => (
            <React.Fragment key={code}>
              {idx > 0 && (
                <span className="text-stone-300 text-xs select-none" aria-hidden="true">
                  ·
                </span>
              )}
              <button
                type="button"
                onClick={() => onSelectLang(code)}
                className={`min-h-[44px] px-2 text-sm transition-colors ${
                  lang === code
                    ? 'font-bold text-[#166534] underline underline-offset-4 decoration-2'
                    : 'font-medium text-stone-500 hover:text-stone-800'
                }`}
              >
                {code === 'mr' ? 'मराठी' : code === 'hi' ? 'हिंदी' : 'EN'}
              </button>
            </React.Fragment>
          ))}
        </div>

        {/* Open Devanagari Brand Header — Only धैर्य, no boxes or cards */}
        <header className="pt-4 pb-6 text-center">
          <Sprout className="w-7 h-7 text-[#166534]/80 mx-auto mb-2" strokeWidth={1.75} />
          <h1
            data-testid="login-brand-heading"
            className="text-5xl font-bold text-[#166534] leading-tight tracking-normal"
            style={{
              fontFamily: '"Tiro Devanagari Marathi", "Noto Sans Devanagari", system-ui, sans-serif',
            }}
          >
            धैर्य
          </h1>
          <p className="text-sm font-medium text-stone-600 mt-1.5">{t('tagline', lang)}</p>
        </header>

        {/* Offline warning */}
        {!isOnline && (
          <div className="mb-4 border-l-4 border-amber-500 pl-3 py-1 text-sm font-semibold text-amber-950 flex items-start gap-2">
            <WifiOff className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
            <span>{t('offlineAuthNotice', lang)}</span>
          </div>
        )}

        {/* Open Underline Mode Switcher */}
        {mode !== 'recover' && (
          <div className="grid grid-cols-2 border-b border-stone-300/80">
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setMode('login');
              }}
              className={`min-h-[48px] text-base flex items-center justify-center gap-2 -mb-px border-b-2 transition-colors ${
                mode === 'login'
                  ? 'border-[#166534] text-[#166534] font-bold'
                  : 'border-transparent text-stone-500 font-semibold hover:text-stone-800'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>{t('loginTab', lang)}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setMode('register');
              }}
              className={`min-h-[48px] text-base flex items-center justify-center gap-2 -mb-px border-b-2 transition-colors ${
                mode === 'register'
                  ? 'border-[#166534] text-[#166534] font-bold'
                  : 'border-transparent text-stone-500 font-semibold hover:text-stone-800'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>{t('registerTab', lang)}</span>
            </button>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 border-l-4 border-red-600 pl-3 py-1 text-sm font-bold text-red-900 flex items-start gap-2"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-700" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* OPEN MINIMAL LOGIN FORM — directly on the page, no card/box/panel */}
        {mode === 'login' && (
          <form
            onSubmit={handleLoginSubmit}
            data-testid="open-login-form"
            className="mt-6 space-y-6"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-stone-600">{t('authTitle', lang)}</span>
              <ListenButton
                text={`${t('appTitle', lang)}. ${t('loginTab', lang)}. ${t('phoneLabel', lang)}. ${t('pinLabel', lang)}`}
                lang={lang}
                compact
                className="!bg-transparent !border-0 !px-2 text-[#166534] hover:!bg-emerald-900/5"
              />
            </div>

            <div>
              <label htmlFor="login-phone" className="block text-sm font-bold text-stone-800 mb-1">
                {t('phoneLabel', lang)}
              </label>
              <div className="relative">
                <Phone className="w-5 h-5 text-[#166534]/70 absolute left-1 top-1/2 -translate-y-1/2" />
                <input
                  id="login-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  required
                  className="w-full min-h-[54px] border-0 border-b-2 border-stone-300 focus:border-[#166534] pl-9 pr-2 text-lg font-semibold tracking-wide bg-transparent text-stone-900 placeholder:text-stone-400 outline-none transition-colors rounded-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-pin" className="block text-sm font-bold text-stone-800 mb-1">
                {t('pinLabel', lang)}
              </label>
              <div className="relative">
                <KeyRound className="w-5 h-5 text-[#166534]/70 absolute left-1 top-1/2 -translate-y-1/2" />
                <input
                  id="login-pin"
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={4}
                  value={loginPin}
                  onChange={(e) => setLoginPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  required
                  className="w-full min-h-[56px] border-0 border-b-2 border-stone-300 focus:border-[#166534] pl-9 pr-12 text-2xl font-bold tracking-[0.45em] bg-transparent text-stone-900 placeholder:text-stone-400 outline-none transition-colors rounded-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label="Toggle PIN visibility"
                  className="absolute right-0 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-stone-600 hover:text-[#166534]"
                >
                  {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <button
                type="submit"
                disabled={loading || !isOnline}
                className="w-full min-h-[54px] rounded-xl bg-[#166534] hover:bg-[#14532d] text-white text-base font-semibold tracking-wide transition-colors disabled:opacity-50"
              >
                {loading ? '…' : t('loginBtn', lang)}
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setFetchedQuestion(null);
                  setRecPhone(loginPhone);
                  setMode('recover');
                }}
                className="w-full min-h-[46px] text-sm font-semibold text-[#166534] hover:underline"
              >
                {t('forgotPinBtn', lang)}
              </button>
            </div>
          </form>
        )}

        {/* REGISTRATION FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-4">
            <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-stone-900">{t('registerTab', lang)}</h2>
                <ListenButton text={`${t('registerTab', lang)}. ${t('villageLockBanner', lang)}`} lang={lang} compact />
              </div>

              <div>
                <label htmlFor="reg-name" className="block text-sm font-bold text-stone-800 mb-1">
                  {t('farmerNameLabel', lang).replace('(पर्यायी)', '').replace('(वैकल्पिक)', '').replace('(optional)', '')}
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder={lang === 'mr' ? 'उदा. रामदास पाटील' : lang === 'hi' ? 'उदा. रामदास पाटिल' : 'e.g. Ramdas Patil'}
                  required
                  className="w-full min-h-[52px] rounded-xl border-2 border-stone-300 px-3 text-base font-semibold bg-[#FBF9F2]"
                />
              </div>

              <div>
                <span className="block text-sm font-bold text-stone-800 mb-1.5">
                  {t('genderLabel', lang)}
                </span>
                <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label={t('genderLabel', lang)}>
                  {(
                    [
                      { id: 'male', label: t('genderMale', lang), sub: 'Male' },
                      { id: 'female', label: t('genderFemale', lang), sub: 'Female' },
                    ] as Array<{ id: FarmerGender; label: string; sub: string }>
                  ).map((g) => {
                    const selected = regGender === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        data-testid={`gender-${g.id}`}
                        onClick={() => setRegGender(g.id)}
                        className={`min-h-[54px] rounded-xl border-2 px-3 font-bold flex items-center justify-center gap-2 transition-colors ${
                          selected
                            ? 'bg-[#166534] text-white border-[#166534] shadow-sm'
                            : 'bg-[#FBF9F2] text-stone-900 border-stone-300'
                        }`}
                      >
                        <span className="text-base">{g.label}</span>
                        {lang !== 'en' && (
                          <span className={`text-xs ${selected ? 'text-emerald-100' : 'text-stone-500'}`}>
                            ({g.sub})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-sm font-bold text-stone-800 mb-1">
                  {t('phoneLabel', lang)}
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  required
                  className="w-full min-h-[52px] rounded-xl border-2 border-stone-300 px-3 text-lg font-bold bg-[#FBF9F2]"
                />
              </div>
            </section>

            {/* Single-time State / District / Taluka / Village Selection */}
            <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <div className="flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-[#166534]">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t('villageLockBanner', lang)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="reg-state" className="block text-xs font-bold text-stone-700 mb-1">
                    {t('qState', lang)}
                  </label>
                  <select
                    id="reg-state"
                    value={stateId}
                    disabled
                    className="w-full min-h-[48px] rounded-xl border border-stone-300 bg-stone-100 px-2.5 text-sm font-bold"
                  >
                    {STATES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-district" className="block text-xs font-bold text-stone-700 mb-1">
                    {t('qDistrict', lang)}
                  </label>
                  <select
                    id="reg-district"
                    value={districtId}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full min-h-[48px] rounded-xl border-2 border-stone-300 bg-white px-2.5 text-sm font-bold"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-taluka" className="block text-xs font-bold text-stone-700 mb-1">
                    {t('qTaluka', lang)}
                  </label>
                  <select
                    id="reg-taluka"
                    value={talukaId}
                    onChange={(e) => handleTalukaChange(e.target.value)}
                    className="w-full min-h-[48px] rounded-xl border-2 border-stone-300 bg-white px-2.5 text-sm font-bold"
                  >
                    {selectedDistrict.talukas.map((tk) => (
                      <option key={tk.id} value={tk.id}>
                        {tk.name[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-village" className="block text-xs font-bold text-stone-700 mb-1">
                    {t('qVillage', lang)}
                  </label>
                  <select
                    id="reg-village"
                    value={villageId}
                    onChange={(e) => setVillageId(e.target.value)}
                    className="w-full min-h-[48px] rounded-xl border-2 border-stone-300 bg-white px-2.5 text-sm font-bold"
                  >
                    {selectedTaluka.villages.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name[lang]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Essential Farm Basics */}
            <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="reg-acres" className="text-sm font-bold text-stone-800">
                  {t('qAcres', lang)}
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAcres((a) => Math.max(0.5, Number((a - 0.5).toFixed(1))))}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-stone-300 font-bold text-lg"
                  >
                    −
                  </button>
                  <span id="reg-acres" className="text-lg font-bold text-[#166534] tabular-nums w-16 text-center">
                    {acres}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAcres((a) => Math.min(25, Number((a + 0.5).toFixed(1))))}
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-stone-300 font-bold text-lg"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-sm font-bold text-stone-800 mb-1.5">{t('qSoilType', lang)}</span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'black', label: t('soilBlack', lang) },
                      { id: 'red', label: t('soilRed', lang) },
                      { id: 'sandy', label: t('soilSandy', lang) },
                      { id: 'loamy', label: t('soilLoamy', lang) },
                    ] as Array<{ id: SoilType; label: string }>
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSoilType(s.id)}
                      className={`min-h-[44px] rounded-xl border-2 text-xs font-bold px-2 ${
                        soilType === s.id
                          ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                          : 'border-stone-200 text-stone-800'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-bold text-stone-800 mb-1.5">{t('qWaterSource', lang)}</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'well', label: t('wsWell', lang) },
                      { id: 'borewell', label: t('wsBorewell', lang) },
                      { id: 'canal', label: t('wsCanal', lang) },
                      { id: 'river', label: t('wsRiver', lang) },
                      { id: 'rainfed', label: t('wsRainfed', lang) },
                    ] as Array<{ id: WaterSource; label: string }>
                  ).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setWaterSource(w.id)}
                      className={`min-h-[44px] rounded-xl border-2 text-xs font-bold px-1.5 ${
                        waterSource === w.id
                          ? 'bg-emerald-50 border-[#166534] text-[#166534]'
                          : 'border-stone-200 text-stone-800'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 4-Digit PIN & Recovery Question */}
            <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
              <p className="text-xs font-semibold text-stone-600">{t('pinHint', lang)}</p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="reg-pin" className="block text-xs font-bold text-stone-800 mb-1">
                    {t('pinLabel', lang)}
                  </label>
                  <input
                    id="reg-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={regPin}
                    onChange={(e) => setRegPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    required
                    className="w-full min-h-[52px] rounded-xl border-2 border-stone-300 px-3 text-xl font-bold tracking-[0.35em] bg-[#FBF9F2]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-confirm-pin" className="block text-xs font-bold text-stone-800 mb-1">
                    {t('confirmPinLabel', lang)}
                  </label>
                  <input
                    id="reg-confirm-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={regConfirmPin}
                    onChange={(e) => setRegConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    required
                    className="w-full min-h-[52px] rounded-xl border-2 border-stone-300 px-3 text-xl font-bold tracking-[0.35em] bg-[#FBF9F2]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rec-question" className="block text-xs font-bold text-stone-800 mb-1">
                  {t('recoveryQuestionLabel', lang)}
                </label>
                <select
                  id="rec-question"
                  value={recQIdx}
                  onChange={(e) => setRecQIdx(Number(e.target.value))}
                  className="w-full min-h-[48px] rounded-xl border border-stone-300 px-2.5 text-sm font-semibold bg-white"
                >
                  {RECOVERY_QUESTIONS[lang].map((q, idx) => (
                    <option key={idx} value={idx}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="rec-answer" className="block text-xs font-bold text-stone-800 mb-1">
                  {t('recoveryAnswerLabel', lang)}
                </label>
                <input
                  id="rec-answer"
                  type="text"
                  value={recAnswer}
                  onChange={(e) => setRecAnswer(e.target.value)}
                  required
                  className="w-full min-h-[48px] rounded-xl border-2 border-stone-300 px-3 text-base bg-[#FBF9F2]"
                />
              </div>
            </section>

            <button
              type="submit"
              disabled={loading || !isOnline}
              className="w-full min-h-[58px] rounded-2xl bg-[#166534] text-white text-lg font-bold shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>{loading ? '…' : t('registerBtn', lang)}</span>
            </button>
          </form>
        )}

        {/* FORGOT PIN RECOVERY */}
        {mode === 'recover' && (
          <div className="mt-4 rounded-3xl bg-white border border-stone-200 p-5 shadow-sm space-y-4">
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setMode('login');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#166534] min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('back', lang)}</span>
            </button>

            <h2 className="text-xl font-bold text-stone-900">{t('recoverPinTitle', lang)}</h2>

            <div>
              <label htmlFor="rec-phone" className="block text-sm font-bold text-stone-800 mb-1">
                {t('phoneLabel', lang)}
              </label>
              <div className="flex gap-2">
                <input
                  id="rec-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={recPhone}
                  onChange={(e) => setRecPhone(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 min-h-[52px] rounded-xl border-2 border-stone-300 px-3 text-lg font-bold bg-[#FBF9F2]"
                />
                <button
                  type="button"
                  onClick={handleFindRecoveryQuestion}
                  disabled={loading || !isOnline}
                  className="min-h-[52px] px-4 rounded-xl bg-[#166534] text-white font-bold text-sm disabled:opacity-50"
                >
                  {t('next', lang)}
                </button>
              </div>
            </div>

            {fetchedQuestion && (
              <form onSubmit={handleRecoverSubmit} className="space-y-3 pt-2 border-t border-stone-200">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm font-bold text-[#166534]">
                  {fetchedQuestion}
                </div>
                <div>
                  <label htmlFor="rec-ans-verify" className="block text-sm font-bold text-stone-800 mb-1">
                    {t('recoveryAnswerLabel', lang)}
                  </label>
                  <input
                    id="rec-ans-verify"
                    type="text"
                    value={recVerifyAnswer}
                    onChange={(e) => setRecVerifyAnswer(e.target.value)}
                    required
                    className="w-full min-h-[52px] rounded-xl border-2 border-stone-300 px-3 text-base bg-[#FBF9F2]"
                  />
                </div>
                <div>
                  <label htmlFor="rec-new-pin" className="block text-sm font-bold text-stone-800 mb-1">
                    {t('newPinLabel', lang)}
                  </label>
                  <input
                    id="rec-new-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={recNewPin}
                    onChange={(e) => setRecNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="••••"
                    required
                    className="w-full min-h-[52px] rounded-xl border-2 border-stone-300 px-3 text-xl font-bold tracking-[0.35em] bg-[#FBF9F2]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !isOnline}
                  className="w-full min-h-[56px] rounded-2xl bg-[#166534] text-white font-bold text-base disabled:opacity-50"
                >
                  {t('resetPinBtn', lang)}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
