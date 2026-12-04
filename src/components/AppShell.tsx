import React, { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CloudSun,
  Globe,
  Home,
  Landmark,
  MessageCircleQuestion,
  RefreshCw,
  Sprout,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { Language, ScreenId } from '../types';
import { t } from '../data/translations';
import type { SyncIndicatorState } from '../utils/syncStatus';

interface AppShellProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onBack?: () => void;
  canGoBack?: boolean;
  pageTitle?: string;
  isOnline: boolean;
  syncStatus: SyncIndicatorState;
  pendingCount: number;
  onTriggerSync: () => void;
  syncToast: 'idle' | 'syncing' | 'synced';
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  lang,
  onChangeLang,
  activeScreen,
  onNavigate,
  onBack,
  canGoBack = false,
  pageTitle,
  isOnline,
  syncStatus,
  pendingCount,
  onTriggerSync,
  syncToast,
  children,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const navItems: Array<{
    id: ScreenId;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'home', label: t('navHome', lang), icon: <Home className="w-6 h-6" /> },
    { id: 'calendar', label: t('secCalendar', lang).split(' ')[0], icon: <CalendarDays className="w-6 h-6" /> },
    { id: 'weather', label: t('navWeather', lang), icon: <CloudSun className="w-6 h-6" /> },
    { id: 'ask', label: t('navAsk', lang), icon: <MessageCircleQuestion className="w-6 h-6" /> },
    { id: 'schemes', label: t('navSchemes', lang), icon: <Landmark className="w-6 h-6" /> },
  ];

  const statusConfig = (() => {
    switch (syncStatus) {
      case 'offline':
        return {
          label: pendingCount > 0 ? `${t('offline', lang)} (${pendingCount})` : t('offline', lang),
          classes: 'bg-amber-400 text-stone-950',
          icon: <WifiOff className="w-3.5 h-3.5 shrink-0" />,
        };
      case 'syncing':
        return {
          label: t('syncNow', lang).split(' ')[0],
          classes: 'bg-sky-200 text-sky-950',
          icon: <RefreshCw className="w-3.5 h-3.5 shrink-0 animate-spin" />,
        };
      case 'synced':
        return {
          label: t('online', lang),
          classes: 'bg-emerald-200 text-emerald-950',
          icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
        };
      case 'pending':
        return {
          label: `${t('pendingSync', lang)} (${pendingCount})`,
          classes: 'bg-amber-200 text-amber-950',
          icon: <RefreshCw className="w-3.5 h-3.5 shrink-0" />,
        };
      case 'online':
      default:
        return {
          label: t('online', lang),
          classes: 'bg-white/15 text-emerald-100',
          icon: <Wifi className="w-3.5 h-3.5 shrink-0" />,
        };
    }
  })();

  return (
    <div className="min-h-dvh w-full bg-[#e8e3d5] flex justify-center">
      <div className="w-full max-w-[430px] min-h-dvh bg-[#FBF9F2] text-stone-900 shadow-lg flex flex-col relative">
        <header className="sticky top-0 z-30 h-14 bg-[#166534] text-white px-3 flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            {canGoBack && onBack ? (
              <button
                type="button"
                onClick={onBack}
                aria-label={t('back', lang)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/15 active:bg-white/25 transition-colors shrink-0"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Sprout className="w-5 h-5 text-emerald-200" />
              </div>
            )}
            <span className="text-sm font-bold tracking-tight truncate">
              {pageTitle || t('appTitle', lang)}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-testid="header-sync-status"
              data-sync-state={syncStatus}
              onClick={() => {
                if (isOnline) onTriggerSync();
              }}
              aria-label={statusConfig.label}
              title={isOnline ? `${statusConfig.label} · ${t('syncNow', lang)}` : statusConfig.label}
              className={`min-h-[36px] inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${statusConfig.classes}`}
            >
              {statusConfig.icon}
              <span>{statusConfig.label}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                aria-label={t('languageSetting', lang)}
                className="min-h-[44px] px-2.5 flex items-center gap-1 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Globe className="w-4 h-4" />
                <span>{lang === 'mr' ? 'मराठी' : lang === 'hi' ? 'हिंदी' : 'EN'}</span>
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-40 rounded-2xl bg-white text-stone-900 shadow-xl border border-stone-200 p-1.5 z-50">
                  {(['mr', 'hi', 'en'] as Language[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        onChangeLang(code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full min-h-[44px] px-3 rounded-xl text-left text-base font-semibold flex items-center justify-between ${
                        lang === code ? 'bg-emerald-100 text-[#166534]' : 'hover:bg-stone-100'
                      }`}
                    >
                      <span>{code === 'mr' ? 'मराठी' : code === 'hi' ? 'हिंदी' : 'English'}</span>
                      {lang === code && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('my_farm')}
              aria-label={t('secMyFarm', lang)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-white/15 transition-colors"
            >
              <UserCheck className="w-5 h-5" />
            </button>
          </div>
        </header>

        {syncToast !== 'idle' && (
          <div
            role="status"
            aria-live="polite"
            data-testid="sync-toast"
            className={`mx-3 mt-2 rounded-xl px-3.5 py-2.5 text-sm font-bold text-center shadow-md flex items-center justify-center gap-2 ${
              syncToast === 'syncing'
                ? 'bg-sky-900 text-white'
                : 'bg-[#166534] text-white'
            }`}
          >
            {syncToast === 'syncing' ? (
              <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{syncToast === 'syncing' ? t('syncing', lang) : t('synced', lang)}</span>
          </div>
        )}

        <main className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
          {children}
        </main>

        <nav
          aria-label="Primary Navigation"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 pb-safe"
        >
          <div className="grid grid-cols-5 h-16 items-center">
            {navItems.map((item) => {
              const isActive =
                activeScreen === item.id ||
                (item.id === 'home' &&
                  (activeScreen === 'wizard' ||
                    activeScreen === 'my_farm' ||
                    activeScreen === 'crop_care' ||
                    activeScreen === 'finance')) ||
                (item.id === 'schemes' && (activeScreen === 'health' || activeScreen === 'resources'));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex flex-col items-center justify-center h-full px-1 transition-colors ${
                    isActive ? 'text-[#166534] font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <div className={`p-1 rounded-xl ${isActive ? 'bg-emerald-100' : ''}`}>
                    {item.icon}
                  </div>
                  <span className="text-[11px] leading-tight mt-0.5 truncate max-w-full">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
