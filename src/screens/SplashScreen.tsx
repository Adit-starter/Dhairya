import React, { useState } from 'react';
import { ShieldCheck, Sprout, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';
import { t } from '../data/translations';
import { ListenButton } from '../components/ListenButton';

interface SplashScreenProps {
  lang: Language;
  onSelectLang: (lang: Language) => void;
  onAcceptConsent: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  lang,
  onSelectLang,
  onAcceptConsent,
}) => {
  const [showConsentReminder, setShowConsentReminder] = useState(false);

  const spokenSummary = `${t('appSubtitle', lang)}. ${t('tagline', lang)}. ${t('privacyTitle', lang)}. ${t('privacyBody', lang)}`;

  return (
    <div className="min-h-dvh w-full bg-[#e8e3d5] flex justify-center">
      <div className="w-full max-w-[430px] min-h-dvh bg-[#FBF9F2] text-stone-900 shadow-lg flex flex-col justify-between p-5 pt-safe pb-safe">
        {/* Top Brand Hero */}
        <div className="flex flex-col items-center text-center pt-4">
          <div className="w-20 h-20 rounded-3xl bg-[#166534] flex items-center justify-center shadow-md mb-4">
            <Sprout className="w-11 h-11 text-emerald-100" />
          </div>
          <h1 className="text-3xl font-bold text-[#166534] tracking-tight">
            {t('appSubtitle', lang)}
          </h1>
          <p className="text-lg font-medium text-stone-700 mt-1">
            {t('tagline', lang)}
          </p>
          <div className="mt-3">
            <ListenButton text={spokenSummary} lang={lang} />
          </div>
        </div>

        {/* Language Selection (3 Big Buttons) */}
        <section className="my-5" aria-label={t('chooseLanguage', lang)}>
          <h2 className="text-base font-bold text-stone-800 mb-3 text-center">
            {t('chooseLanguage', lang)}
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { code: 'mr' as Language, label: 'मराठी', sub: 'Marathi' },
                { code: 'hi' as Language, label: 'हिंदी', sub: 'Hindi' },
                { code: 'en' as Language, label: 'English', sub: 'English' },
              ]
            ).map((opt) => {
              const selected = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onSelectLang(opt.code)}
                  className={`min-h-[68px] rounded-2xl border-2 px-2 py-3 flex flex-col items-center justify-center transition-colors ${
                    selected
                      ? 'bg-[#166534] text-white border-[#166534] shadow-sm'
                      : 'bg-white text-stone-900 border-stone-300 hover:border-[#166534]'
                  }`}
                >
                  <span className="text-lg font-bold">{opt.label}</span>
                  <span className={`text-xs mt-0.5 ${selected ? 'text-emerald-100' : 'text-stone-500'}`}>
                    {opt.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Privacy & Consent Card (Mandatory) */}
        <section className="rounded-3xl bg-white border border-stone-200 p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-[#166534] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-900">{t('privacyTitle', lang)}</h2>
              <p className="text-base text-stone-700 mt-1.5 leading-relaxed">
                {t('privacyBody', lang)}
              </p>
            </div>
          </div>

          {showConsentReminder && (
            <p className="mt-3 text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-300 rounded-xl px-3 py-2">
              {t('consentRequiredNote', lang)}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setShowConsentReminder(false);
              onAcceptConsent();
            }}
            className="mt-5 w-full min-h-[60px] rounded-2xl bg-[#166534] hover:bg-[#14532d] active:scale-[0.99] text-white text-lg font-bold flex items-center justify-center gap-2 shadow-md transition-all"
          >
            <CheckCircle2 className="w-6 h-6" />
            <span>{t('agreeContinue', lang)}</span>
          </button>
        </section>
      </div>
    </div>
  );
};
