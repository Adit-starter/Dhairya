import React, { useRef, useState } from 'react';
import { Mic, MicOff, Phone, Send } from 'lucide-react';
import { FaqEntry, Language } from '../types';
import { t } from '../data/translations';
import { FAQS } from '../data/faq';
import { KRISHI_HELPLINE_DEMO } from '../data/resources';
import { matchFaq } from '../utils/faqMatcher';
import { isSpeechRecognitionSupported, startVoiceRecognition } from '../services/speechService';
import { ListenButton } from '../components/ListenButton';
import { SourceFooter } from '../components/SourceFooter';

interface AskScreenProps {
  lang: Language;
}

interface ChatItem {
  id: string;
  query: string;
  matched: boolean;
  entry: FaqEntry | null;
}

export const AskScreen: React.FC<AskScreenProps> = ({ lang }) => {
  const [inputText, setInputText] = useState('');
  const [history, setHistory] = useState<ChatItem[]>([]);
  const [listening, setListening] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const stopRecRef = useRef<(() => void) | null>(null);

  const submitQuery = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    const res = matchFaq(clean);
    setHistory((prev) => [
      {
        id: `q_${Date.now()}`,
        query: clean,
        matched: res.matched,
        entry: res.entry,
      },
      ...prev,
    ]);
    setInputText('');
    setMicNote(null);
  };

  const handleMicToggle = () => {
    if (listening) {
      stopRecRef.current?.();
      setListening(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setMicNote(t('micUnsupported', lang));
      return;
    }

    setMicNote(null);
    setListening(true);
    stopRecRef.current = startVoiceRecognition(
      lang,
      (transcript) => {
        setInputText(transcript);
        submitQuery(transcript);
      },
      () => {
        setListening(false);
        setMicNote(t('micUnsupported', lang));
      },
      () => {
        setListening(false);
      }
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-stone-900">{t('askTitle', lang)}</h1>
        <p className="text-base text-stone-600 mt-1">{t('askHint', lang)}</p>
      </div>

      {/* Suggested Question Chips */}
      <div className="flex flex-wrap gap-2">
        {FAQS.slice(0, 4).map((faq) => (
          <button
            key={faq.id}
            type="button"
            onClick={() => submitQuery(faq.question[lang])}
            className="min-h-[48px] px-3.5 py-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 text-[#166534] text-sm font-bold text-left hover:bg-emerald-100 transition-colors"
          >
            {faq.question[lang]}
          </button>
        ))}
      </div>

      {/* Input Box + Mic Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuery(inputText);
        }}
        className="rounded-2xl bg-white border border-stone-200 p-3 shadow-sm space-y-2.5"
      >
        <label htmlFor="ask-input" className="sr-only">
          {t('askPlaceholder', lang)}
        </label>
        <input
          id="ask-input"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={t('askPlaceholder', lang)}
          className="w-full min-h-[52px] rounded-xl border border-stone-300 px-3.5 text-base bg-[#FBF9F2]"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleMicToggle}
            className={`min-h-[52px] px-4 rounded-xl border-2 font-bold flex items-center justify-center gap-2 ${
              listening
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-white text-[#166534] border-[#166534]'
            }`}
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            <span>{listening ? t('micListening', lang) : t('micBtn', lang)}</span>
          </button>

          <button
            type="submit"
            className="flex-1 min-h-[52px] rounded-xl bg-[#166534] text-white font-bold flex items-center justify-center gap-2 hover:bg-[#14532d]"
          >
            <Send className="w-5 h-5" />
            <span>{t('sendBtn', lang)}</span>
          </button>
        </div>

        {micNote && (
          <p className="text-sm font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
            {micNote}
          </p>
        )}
      </form>

      {/* Answers */}
      <div className="space-y-3" aria-live="polite">
        {history.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm space-y-3"
          >
            <div className="text-sm font-bold text-stone-600">❓ {item.query}</div>

            {item.matched && item.entry ? (
              <>
                <p className="text-base text-stone-900 leading-relaxed">
                  {item.entry.answer[lang]}
                </p>
                <ListenButton text={item.entry.answer[lang]} lang={lang} />
                <SourceFooter
                  source={item.entry.source[lang]}
                  lastReviewed={item.entry.lastReviewed}
                  lang={lang}
                />
              </>
            ) : (
              <div className="space-y-3">
                <p className="text-base font-bold text-amber-950 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  {t('noFaqMatch', lang)}
                </p>
                <ListenButton text={t('noFaqMatch', lang)} lang={lang} />
                <a
                  href={`tel:${KRISHI_HELPLINE_DEMO.phone}`}
                  className="w-full min-h-[56px] rounded-xl bg-[#166534] text-white font-bold flex items-center justify-center gap-2"
                >
                  <Phone className="w-5 h-5" />
                  <span>{KRISHI_HELPLINE_DEMO.name[lang]} · {KRISHI_HELPLINE_DEMO.displayPhone}</span>
                </a>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};
