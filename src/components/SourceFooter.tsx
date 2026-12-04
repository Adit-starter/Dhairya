import React from 'react';
import { Phone } from 'lucide-react';
import { Language } from '../types';
import { t } from '../data/translations';
import { KRISHI_HELPLINE_DEMO } from '../data/resources';

interface SourceFooterProps {
  source: string;
  lastReviewed: string;
  badgeType?: 'general' | 'weather';
  showExpertButton?: boolean;
  lang: Language;
}

export const SourceFooter: React.FC<SourceFooterProps> = ({
  source,
  lastReviewed,
  badgeType = 'general',
  showExpertButton = false,
  lang,
}) => {
  return (
    <div className="mt-3 pt-2.5 border-t border-stone-200/80 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600">
        <span className="font-semibold text-[#166534]">
          {badgeType === 'weather' ? t('locationWeatherBadge', lang) : t('generalGuidanceBadge', lang)}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {t('sourceLabel', lang)}: {source}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {t('lastReviewedLabel', lang)}: {lastReviewed}
        </span>
      </div>
      {showExpertButton && (
        <a
          href={`tel:${KRISHI_HELPLINE_DEMO.phone}`}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2 rounded-xl border border-[#166534]/30 bg-emerald-50/70 text-[#166534] text-sm font-semibold hover:bg-emerald-100 transition-colors"
        >
          <Phone className="w-4 h-4" />
          <span>{t('callKrishi', lang)} ({KRISHI_HELPLINE_DEMO.displayPhone})</span>
        </a>
      )}
    </div>
  );
};
