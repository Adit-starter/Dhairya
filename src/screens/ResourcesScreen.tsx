import React, { Suspense, lazy, useState } from 'react';
import { FlaskConical, Lightbulb, MapPin, Phone, Tractor } from 'lucide-react';
import { Language } from '../types';
import { t } from '../data/translations';
import { RESOURCES } from '../data/resources';
import { ListenButton } from '../components/ListenButton';
import { SourceFooter } from '../components/SourceFooter';

const LazyResourceMap = lazy(() => import('../components/ResourceMap'));

interface ResourcesScreenProps {
  lang: Language;
  isOnline: boolean;
  districtId?: string;
}

export const ResourcesScreen: React.FC<ResourcesScreenProps> = ({ lang, isOnline, districtId }) => {
  const [tab, setTab] = useState<'equipment' | 'soil_lab' | 'alternative'>('equipment');
  const [showMap, setShowMap] = useState(false);

  const items = RESOURCES.filter((r) => r.category === tab).sort((a, b) => {
    if (districtId) {
      const aMatch = a.districtId === districtId ? 0 : 1;
      const bMatch = b.districtId === districtId ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
    }
    return a.distanceKm - b.distanceKm;
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-stone-900">{t('resourcesTitle', lang)}</h1>

      {/* 3 Category Tabs */}
      <div className="grid grid-cols-3 gap-2" role="tablist">
        {(
          [
            { id: 'equipment', label: t('tabEquipment', lang), icon: <Tractor className="w-5 h-5" /> },
            { id: 'soil_lab', label: t('tabSoilLabs', lang), icon: <FlaskConical className="w-5 h-5" /> },
            { id: 'alternative', label: t('tabAlternatives', lang), icon: <Lightbulb className="w-5 h-5" /> },
          ] as const
        ).map((tb) => {
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(tb.id)}
              className={`min-h-[60px] px-2 py-2 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 text-center text-xs font-bold transition-colors ${
                active
                  ? 'bg-[#166534] text-white border-[#166534]'
                  : 'bg-white text-stone-800 border-stone-200'
              }`}
            >
              {tb.icon}
              <span className="leading-tight">{tb.label}</span>
            </button>
          );
        })}
      </div>

      {/* Map toggle (lazy-loaded when online; fallback notice when offline) */}
      {tab !== 'alternative' && (
        <div>
          {!isOnline ? (
            <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-sm font-medium text-amber-950">
              {t('offlineMapFallback', lang)}
            </div>
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setShowMap((v) => !v)}
                className="w-full min-h-[48px] rounded-xl border border-[#166534] bg-white text-[#166534] font-bold flex items-center justify-center gap-2"
              >
                <MapPin className="w-5 h-5" />
                <span>{showMap ? t('hideMap', lang) : t('showMap', lang)}</span>
              </button>
              {showMap && (
                <Suspense
                  fallback={
                    <div className="w-full h-56 rounded-2xl bg-stone-200 flex items-center justify-center text-sm font-semibold text-stone-600">
                      Loading map…
                    </div>
                  }
                >
                  <LazyResourceMap items={items} lang={lang} />
                </Suspense>
              )}
            </div>
          )}
        </div>
      )}

      {/* Resource Cards */}
      <div className="space-y-3">
        {items.map((item) => {
          const speakText = `${item.name[lang]}. ${item.priceText[lang]}. ${item.detail[lang]}`;
          return (
            <article
              key={item.id}
              className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-stone-900 leading-snug">{item.name[lang]}</h2>
                  <div className="text-sm font-bold text-[#166534] mt-0.5">
                    {item.priceText[lang]}
                    {item.distanceKm > 0 && (
                      <span className="text-stone-600 font-semibold">
                        {' '}
                        · {item.distanceKm} {t('distanceAway', lang)}
                      </span>
                    )}
                  </div>
                </div>
                <ListenButton text={speakText} lang={lang} compact />
              </div>

              <p className="text-base text-stone-700 leading-relaxed">{item.detail[lang]}</p>

              <a
                href={`tel:${item.phone}`}
                className="w-full min-h-[52px] rounded-xl bg-emerald-50 border border-[#166534]/30 text-[#166534] font-bold flex items-center justify-center gap-2 hover:bg-emerald-100 transition-colors"
              >
                <Phone className="w-5 h-5" />
                <span>{t('callNow', lang)} ({item.phone})</span>
              </a>

              <SourceFooter
                source="Maharashtra CHC / KVK Directory"
                lastReviewed="2026-05-10"
                lang={lang}
              />
            </article>
          );
        })}
      </div>
    </div>
  );
};
