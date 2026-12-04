import React, { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { Language } from '../types';
import { t } from '../data/translations';
import { speakText, stopSpeaking } from '../services/speechService';

interface ListenButtonProps {
  text: string;
  lang: Language;
  compact?: boolean;
  className?: string;
}

export const ListenButton: React.FC<ListenButtonProps> = ({
  text,
  lang,
  compact = false,
  className = '',
}) => {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (speaking) stopSpeaking();
    };
  }, [speaking]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakText(text, lang, () => setSpeaking(false));
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={speaking ? t('stopListening', lang) : `${t('listen', lang)}`}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border font-semibold transition-colors whitespace-nowrap shrink-0 ${
        speaking
          ? 'bg-[#166534] text-white border-[#166534]'
          : 'bg-emerald-50 text-[#166534] border-emerald-300 hover:bg-emerald-100'
      } ${compact ? 'min-h-[44px] px-3 py-1.5 text-sm' : 'min-h-[48px] px-4 py-2 text-base'} ${className}`}
    >
      {speaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-5 h-5" />}
      <span>{speaking ? t('stopListening', lang) : t('listen', lang)}</span>
    </button>
  );
};
