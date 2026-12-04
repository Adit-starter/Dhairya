import React from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  CloudSun,
  HeartHandshake,
  IndianRupee,
  Landmark,
  Lock,
  Sprout,
  Tractor,
  UserCheck,
} from 'lucide-react';
import type {
  FarmerProfile,
  Language,
  SavedCropPlan,
  ScreenId,
  VillageWeatherRecord,
} from '../types';
import { t } from '../data/translations';
import { findVillage } from '../data/districts';
import { CROPS } from '../data/crops';
import { formatWeatherTime, getWeatherEmoji } from '../services/weatherService';
import { buildFarmingCalendar } from '../utils/calendar';
import { formatPersonalizedGreeting } from '../utils/greeting';
import { ListenButton } from '../components/ListenButton';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface HomeScreenProps {
  lang: Language;
  profile: FarmerProfile;
  weather: VillageWeatherRecord | null;
  weatherFromCache: boolean;
  savedPlans: SavedCropPlan[];
  onNavigate: (screen: ScreenId) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  lang,
  profile,
  weather,
  weatherFromCache,
  savedPlans,
  onNavigate,
}) => {
  const { district, taluka, village } = findVillage(
    profile.districtId,
    profile.villageId,
    profile.talukaId
  );

  const greetingDisplay = formatPersonalizedGreeting(profile.name, profile.gender);

  const weatherSpeakText = weather
    ? `${t('todayWeather', lang)}: ${village.name[lang]}. ${weather.forecast.current_weather.temperature}°C. ${weather.alert.title[lang]}.`
    : t('greetingSub', lang);

  // Clean 9-section Dashboard without duplicated tiles
  const sections: Array<{
    id: ScreenId;
    label: string;
    icon: React.ReactNode;
    accent: string;
    badge?: number;
  }> = [
    {
      id: 'my_farm',
      label: t('secMyFarm', lang),
      icon: <UserCheck className="w-7 h-7 text-[#166534]" />,
      accent: 'bg-white text-stone-900 border-stone-200',
    },
    {
      id: 'wizard',
      label: t('secCropPlanning', lang),
      icon: <Sprout className="w-7 h-7 text-white" />,
      accent: 'bg-[#166534] text-white border-[#166534]',
    },
    {
      id: 'crop_care',
      label: t('secCropCare', lang),
      icon: <HeartHandshake className="w-7 h-7 text-emerald-700" />,
      accent: 'bg-white text-stone-900 border-stone-200',
    },
    {
      id: 'health',
      label: t('secCropHealth', lang),
      icon: <Camera className="w-7 h-7 text-red-700" />,
      accent: 'bg-white text-stone-900 border-stone-200',
    },
    {
      id: 'weather',
      label: t('secWeather', lang),
      icon: <CloudSun className="w-7 h-7 text-amber-700" />,
      accent: 'bg-white text-stone-900 border-stone-200',
    },
    {
      id: 'calendar',
      label: t('secCalendar', lang),
      icon: <CalendarDays className="w-7 h-7 text-[#166534]" />,
      accent: 'bg-white text-stone-900 border-stone-200',
      badge: savedPlans.length > 0 ? savedPlans.length : undefined,
    },
    {
      id: 'resources',
      label: t('secResources', lang),
      icon: <Tractor className="w-7 h-7 text-stone-700" />,
      accent: 'bg-white text-stone-900 border-stone-200',
    },
    {
      id: 'finance',
      label: t('secFinance', lang),
      icon: <IndianRupee className="w-7 h-7 text-sky-800" />,
      accent: 'bg-white text-stone-900 border-stone-200',
    },
    {
      id: 'schemes',
      label: t('secSchemes', lang),
      icon: <Landmark className="w-7 h-7 text-[#166534]" />,
      accent: 'bg-emerald-50 text-stone-900 border-emerald-300 col-span-2',
    },
  ];

  const { scheduledTasks } = buildFarmingCalendar(savedPlans, CROPS, weather);
  const nextPendingTask = scheduledTasks.find((task) => !task.completed && (task.isToday || task.isUpcoming)) ??
    scheduledTasks.find((task) => !task.completed);

  return (
    <div className="space-y-4">
      {/* Personalised Marathi Welcome Greeting & Locked Village Chip */}
      <section className="rounded-2xl bg-gradient-to-r from-emerald-50 via-[#FBF9F2] to-amber-50/60 border border-emerald-200 p-3.5 shadow-sm flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1
            data-testid="dashboard-greeting"
            className="text-2xl font-extrabold text-[#14532d] leading-snug break-words"
          >
            {greetingDisplay}
          </h1>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#166534] bg-white border border-emerald-200 rounded-lg px-2.5 py-1 mt-1.5">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {village.name[lang]}, {taluka.name[lang]}, {district.name[lang]}
            </span>
          </div>
        </div>
        <ListenButton text={`${greetingDisplay}. ${weatherSpeakText}`} lang={lang} compact />
      </section>

      <PWAInstallButton lang={lang} />

      {/* Compact Live Weather Summary Card */}
      {weather ? (
        <section
          onClick={() => onNavigate('weather')}
          role="region"
          aria-label={t('todayWeather', lang)}
          className="rounded-2xl bg-white border border-stone-200 p-3.5 shadow-sm cursor-pointer hover:border-[#166534] transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#166534]">
                {t('todayWeather', lang)} · {village.name[lang]}
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-bold tabular-nums text-stone-900">
                  {weather.forecast.current_weather.temperature}°C
                </span>
                <span className="text-sm text-stone-600">
                  {t('rainLabel', lang)}: {weather.forecast.daily.precipitation_probability_max[0]}%
                </span>
              </div>
            </div>
            <div className="text-4xl" aria-hidden="true">
              {getWeatherEmoji(weather.forecast.current_weather.weathercode)}
            </div>
          </div>

          <div className="mt-1.5 text-xs text-stone-500 flex flex-wrap items-center gap-2">
            <span>
              {t('lastUpdated', lang)}: {formatWeatherTime(weather.fetchedAt, lang)}
            </span>
            {weatherFromCache && (
              <span className="text-amber-800 font-semibold">· {t('offline', lang)}</span>
            )}
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => onNavigate('weather')}
          className="w-full rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-left text-sm font-bold text-amber-950 flex items-center justify-between"
        >
          <span>{t('weatherTitle', lang)}</span>
          <span>→</span>
        </button>
      )}

      {/* Active Weather Warning */}
      {weather && weather.alert.level !== 'none' && (
        <div
          className={`rounded-2xl border p-3.5 space-y-1.5 ${
            weather.alert.level === 'severe'
              ? 'bg-red-50 border-red-300 text-red-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle
              className={`w-5 h-5 shrink-0 ${
                weather.alert.level === 'severe' ? 'text-red-700' : 'text-amber-700'
              }`}
            />
            <h2 className="text-sm font-bold">{weather.alert.title[lang]}</h2>
          </div>
          <p className="text-xs leading-relaxed">{weather.alert.message[lang]}</p>
        </div>
      )}

      {/* 9 Organized Agricultural Sections */}
      <section aria-label={t('navHome', lang)}>
        <div className="grid grid-cols-2 gap-2.5">
          {sections.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => onNavigate(tile.id)}
              className={`min-h-[80px] rounded-2xl border p-3 flex flex-col items-start justify-between text-left shadow-sm active:scale-[0.98] transition-all ${tile.accent}`}
            >
              <div className="w-full flex items-center justify-between">
                {tile.icon}
                {typeof tile.badge === 'number' && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-emerald-100 text-[#166534] tabular-nums">
                    {tile.badge}
                  </span>
                )}
              </div>
              <span className="text-base font-bold leading-snug mt-1.5">{tile.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Single Upcoming Calendar Highlight (links cleanly to Farming Calendar) */}
      {nextPendingTask && (
        <button
          type="button"
          onClick={() => onNavigate('calendar')}
          className="w-full text-left rounded-2xl bg-white border border-stone-200 p-4 shadow-sm hover:border-[#166534] transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#166534]">
            <span>{t('todaysTasksTitle', lang)}</span>
            <span>{nextPendingTask.dateISO} →</span>
          </div>
          <div className="text-base font-bold text-stone-900 mt-1">
            {nextPendingTask.cropEmoji} {nextPendingTask.cropName[lang]} · {nextPendingTask.stageName[lang]}
          </div>
          <p className="text-sm text-stone-600 mt-0.5 line-clamp-2">{nextPendingTask.detail[lang]}</p>
        </button>
      )}
    </div>
  );
};
