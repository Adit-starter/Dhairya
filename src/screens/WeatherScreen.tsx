import React from 'react';
import { AlertTriangle, Droplets, Lock, RefreshCw, Wind } from 'lucide-react';
import type { Language, VillageWeatherRecord } from '../types';
import { t } from '../data/translations';
import { findVillage } from '../data/districts';
import { formatWeatherTime, getWeatherEmoji } from '../services/weatherService';
import { ListenButton } from '../components/ListenButton';
import { SourceFooter } from '../components/SourceFooter';

interface WeatherScreenProps {
  lang: Language;
  districtId: string;
  talukaId: string;
  villageId: string;
  weather: VillageWeatherRecord | null;
  weatherError?: string | null;
  fromCache: boolean;
  isOnline: boolean;
  onRefresh: () => void;
}

export const WeatherScreen: React.FC<WeatherScreenProps> = ({
  lang,
  districtId,
  talukaId,
  villageId,
  weather,
  weatherError,
  fromCache,
  isOnline,
  onRefresh,
}) => {
  const { district, taluka, village } = findVillage(districtId, villageId, talukaId);

  const spokenText = weather
    ? `${village.name[lang]}. ${weather.forecast.current_weather.temperature}°C. ${weather.alert.title[lang]}. ${weather.alert.message[lang]}. ${weather.guidance
        .map((g) => g[lang])
        .join('. ')}`
    : '';

  const formatDayLabel = (isoDate: string) => {
    try {
      const d = new Date(isoDate);
      const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
      return d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
    } catch {
      return isoDate;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900">{t('weatherTitle', lang)}</h1>
        {weather && <ListenButton text={spokenText} lang={lang} compact />}
      </div>

      {(!isOnline || fromCache) && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-sm font-bold text-amber-950">
          {weather ? t('offlineWeatherNotice', lang) : t('weatherOnlineRequiredNotice', lang)}
        </div>
      )}

      {/* Locked Registered Location Display (NO Village Selector!) */}
      <section className="rounded-2xl bg-white border border-stone-200 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#166534]">
              <Lock className="w-3.5 h-3.5" />
              <span>{t('lockedVillageLabel', lang)}</span>
            </div>
            <div className="text-lg font-bold text-stone-900 mt-0.5">
              {village.name[lang]} · {taluka.name[lang]} · {district.name[lang]}
            </div>
          </div>
          <button
            type="button"
            disabled={!isOnline}
            onClick={onRefresh}
            className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl bg-emerald-50 text-[#166534] font-bold text-sm disabled:opacity-50"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{t('refreshWeather', lang)}</span>
          </button>
        </div>

        <div className="text-xs text-stone-600">
          {t('lastUpdated', lang)}: {weather ? formatWeatherTime(weather.fetchedAt, lang) : '—'}
        </div>
      </section>

      {weatherError && !weather && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-sm font-bold text-amber-950">
          {weatherError}
        </div>
      )}

      {weather && (
        <>
          {weather.alert.level !== 'none' && (
            <div
              className={`rounded-2xl border p-4 flex items-start gap-3 ${
                weather.alert.level === 'severe'
                  ? 'bg-red-50 border-red-300 text-red-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              <AlertTriangle
                className={`w-6 h-6 shrink-0 mt-0.5 ${
                  weather.alert.level === 'severe' ? 'text-red-700' : 'text-amber-700'
                }`}
              />
              <div>
                <h2 className="text-base font-bold">{weather.alert.title[lang]}</h2>
                <p className="text-sm mt-1 leading-relaxed">{weather.alert.message[lang]}</p>
              </div>
            </div>
          )}

          <section className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-[#166534]">{village.name[lang]}</div>
                <div className="text-4xl font-bold tabular-nums text-stone-900 mt-1">
                  {weather.forecast.current_weather.temperature}°C
                </div>
              </div>
              <div className="text-6xl" aria-hidden="true">
                {getWeatherEmoji(weather.forecast.current_weather.weathercode)}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-stone-100 text-center">
              <div className="rounded-xl bg-[#FBF9F2] p-2">
                <Droplets className="w-5 h-5 text-sky-700 mx-auto" />
                <div className="text-xs text-stone-600 mt-1">{t('rainLabel', lang)}</div>
                <div className="text-base font-bold tabular-nums">
                  {weather.forecast.daily.precipitation_sum[0]} mm
                </div>
              </div>
              <div className="rounded-xl bg-[#FBF9F2] p-2">
                <Wind className="w-5 h-5 text-stone-700 mx-auto" />
                <div className="text-xs text-stone-600 mt-1">{t('windLabel', lang)}</div>
                <div className="text-base font-bold tabular-nums">
                  {weather.forecast.current_weather.windspeed} km/h
                </div>
              </div>
              <div className="rounded-xl bg-[#FBF9F2] p-2">
                <span className="text-lg" aria-hidden="true">💧</span>
                <div className="text-xs text-stone-600 mt-0.5">{t('humidityLabel', lang)}</div>
                <div className="text-base font-bold tabular-nums">{weather.forecast.current_humidity}%</div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#166534]">{t('weatherGuidanceTitle', lang)}</h2>
              <ListenButton
                text={weather.guidance.map((g) => g[lang]).join('. ')}
                lang={lang}
                compact
              />
            </div>
            <ul className="space-y-2">
              {weather.guidance.map((tip, i) => (
                <li
                  key={i}
                  className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-base text-stone-900 leading-relaxed"
                >
                  {tip[lang]}
                </li>
              ))}
            </ul>
            <SourceFooter
              source={weather.sourceName || 'Open-Meteo Live Forecast'}
              lastReviewed={weather.fetchedAt.slice(0, 10)}
              badgeType="weather"
              lang={lang}
            />
          </section>

          <section className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm space-y-2.5">
            <h2 className="text-lg font-bold text-stone-900">{t('forecast7Day', lang)}</h2>
            <div className="divide-y divide-stone-100">
              {weather.forecast.daily.time.map((dateStr, i) => (
                <div key={dateStr} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl" aria-hidden="true">
                      {getWeatherEmoji(weather.forecast.daily.weathercode[i])}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-stone-900">{formatDayLabel(dateStr)}</div>
                      <div className="text-xs text-sky-800 font-semibold tabular-nums">
                        ☔ {weather.forecast.daily.precipitation_probability_max[i]}% ·{' '}
                        {weather.forecast.daily.precipitation_sum[i]} mm
                      </div>
                    </div>
                  </div>
                  <div className="text-base font-bold tabular-nums text-stone-900 shrink-0">
                    {weather.forecast.daily.temperature_2m_max[i]}° /{' '}
                    <span className="text-stone-500">{weather.forecast.daily.temperature_2m_min[i]}°</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
