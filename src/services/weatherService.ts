import type { VillageWeatherRecord } from '../types';
import { apiFetch } from './apiClient';
import { cacheWeather, getCachedWeather } from './storageService';

export interface WeatherFetchResult {
  record: VillageWeatherRecord | null;
  fromCache: boolean;
  error?: string;
}

/**
 * Fetches live Open-Meteo weather via /api/weather for the farmer's locked village.
 * Falls back ONLY to genuinely cached real weather in IndexedDB when offline or unreachable.
 * Never returns fabricated/mock weather.
 */
export async function fetchVillageWeather(
  villageId: string,
  forceRefresh = false
): Promise<WeatherFetchResult> {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const cached = await getCachedWeather(villageId);

  if (!isOnline) {
    return {
      record: cached,
      fromCache: Boolean(cached),
      error: cached ? undefined : 'Offline and no cached weather available yet.',
    };
  }

  // Use recent cache (under 30 mins) unless forceRefresh is requested
  if (!forceRefresh && cached) {
    const ageMs = Date.now() - Date.parse(cached.fetchedAt);
    if (!Number.isNaN(ageMs) && ageMs < 30 * 60 * 1000) {
      return { record: cached, fromCache: false };
    }
  }

  try {
    const res = await apiFetch('/api/weather');
    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      return {
        record: cached,
        fromCache: Boolean(cached),
        error: errBody.error || 'Weather service unavailable',
      };
    }
    const data = (await res.json()) as { record?: VillageWeatherRecord };
    if (!data.record) {
      return {
        record: cached,
        fromCache: Boolean(cached),
        error: 'Weather data unavailable',
      };
    }
    await cacheWeather(data.record);
    return { record: data.record, fromCache: false };
  } catch {
    return {
      record: cached,
      fromCache: Boolean(cached),
      error: cached ? undefined : 'Unable to reach live weather service.',
    };
  }
}

export function getWeatherEmoji(weatherCode: number): string {
  if (weatherCode >= 61) return '🌧️';
  if (weatherCode >= 51) return '🌦️';
  if (weatherCode >= 3) return '☁️';
  if (weatherCode >= 1) return '⛅';
  return '☀️';
}

export function formatWeatherTime(iso: string, lang: 'mr' | 'hi' | 'en'): string {
  try {
    const d = new Date(iso);
    const locale = lang === 'mr' ? 'mr-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    return d.toLocaleString(locale, {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
