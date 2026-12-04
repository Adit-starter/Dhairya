import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Language } from '../types';
import { t } from '../data/translations';
import { SCHEMES } from '../data/schemes';
import { ListenButton } from '../components/ListenButton';
import { SourceFooter } from '../components/SourceFooter';

interface SchemesScreenProps {
  lang: Language;
}

export const SchemesScreen: React.FC<SchemesScreenProps> = ({ lang }) => {
  const [expandedId, setExpandedId] = useState<string>(SCHEMES[0].id);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-stone-900">{t('schemesTitle', lang)}</h1>

      <div className="space-y-3">
        {SCHEMES.map((scheme) => {
          const isOpen = expandedId === scheme.id;
          const speakText = `${scheme.name[lang]}. ${scheme.benefit[lang]}. ${t('eligibilityLabel', lang)}: ${scheme.eligibility[lang]}. ${scheme.steps
            .map((st) => st[lang])
            .join(' ')}`;

          return (
            <article
              key={scheme.id}
              className="rounded-2xl bg-white border border-stone-200 shadow-sm overflow-hidden"
            >
              <div className="p-4 flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : scheme.id)}
                  aria-expanded={isOpen}
                  className="flex-1 text-left min-h-[44px]"
                >
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-[#166534] leading-snug">
                      {scheme.name[lang]}
                    </h2>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-stone-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-stone-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-base font-medium text-stone-800 mt-1">{scheme.benefit[lang]}</p>
                </button>
                <ListenButton text={speakText} lang={lang} compact />
              </div>

              {isOpen && (
                <div className="px-4 pb-4 pt-2 border-t border-stone-100 space-y-3">
                  <div className="rounded-xl bg-[#FBF9F2] p-3 border border-stone-200">
                    <div className="text-sm font-bold text-stone-900">{t('eligibilityLabel', lang)}</div>
                    <p className="text-sm text-stone-800 mt-1">{scheme.eligibility[lang]}</p>
                  </div>

                  <div>
                    <div className="text-sm font-bold text-stone-900 mb-1">{t('docsLabel', lang)}</div>
                    <ul className="list-disc pl-5 text-sm text-stone-800 space-y-0.5">
                      {scheme.documents.map((doc, idx) => (
                        <li key={idx}>{doc[lang]}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="text-sm font-bold text-[#166534] mb-1">{t('stepsLabel', lang)}</div>
                    <ul className="space-y-1.5 text-sm text-stone-800">
                      {scheme.steps.map((st, idx) => (
                        <li key={idx} className="rounded-xl bg-emerald-50/50 border border-emerald-200 p-2.5">
                          {st[lang]}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                    {scheme.officialNote[lang]}
                  </p>

                  <SourceFooter
                    source={scheme.source[lang]}
                    lastReviewed={scheme.lastReviewed}
                    showExpertButton
                    lang={lang}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
