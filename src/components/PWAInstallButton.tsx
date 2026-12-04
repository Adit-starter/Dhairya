import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { Language } from '../types';
import { t } from '../data/translations';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full min-h-[56px] flex items-center justify-center gap-2 rounded-2xl bg-[#166534] text-white font-semibold px-4 py-3 shadow-sm hover:bg-[#14532d] transition-colors"
      >
        <Download className="w-5 h-5" />
        <span>{t('installApp', lang)}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full min-h-[56px] flex items-center justify-center gap-2 rounded-2xl border border-[#166534] bg-white text-[#166534] font-semibold px-4 py-3 hover:bg-emerald-50 transition-colors"
        >
          <Download className="w-5 h-5" />
          <span>{t('installApp', lang)}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[#FBF9F2] p-6 shadow-xl border border-stone-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-stone-900">{t('installApp', lang)}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t('cancelBtn', lang)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-600 hover:bg-stone-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-base text-stone-700 leading-relaxed">
                1. Safari मधून <strong>Share</strong> बटण दाबा.<br />
                2. खाली स्क्रोल करून <strong>Add to Home Screen</strong> निवडा.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full min-h-[48px] rounded-xl bg-[#166534] text-white font-semibold"
              >
                OK
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
