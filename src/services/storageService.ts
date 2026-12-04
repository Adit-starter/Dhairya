import { openDB, IDBPDatabase } from 'idb';
import type {
  FarmerProfile,
  FinanceEntry,
  Language,
  SavedCropPlan,
  VillageWeatherRecord,
} from '../types';
import { getMemoryBearerToken } from './apiClient';

export const DB_NAME = 'dhairya_offline_db';
export const DB_VERSION = 3;
export const SYNC_TAG = 'dhairya-offline-sync';

const LS_LANG_KEY = 'dhairya_language';
const LS_CONSENT_KEY = 'dhairya_consent';

export interface SyncQueueItem {
  id: string;
  entityType: 'profile' | 'plan' | 'delete_plan' | 'finance' | 'delete_finance';
  payload: unknown;
  queuedAt: string;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('profile')) {
          db.createObjectStore('profile');
        }
        if (!db.objectStoreNames.contains('plans')) {
          db.createObjectStore('plans', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('weather')) {
          db.createObjectStore('weather', { keyPath: 'villageId' });
        }
        if (!db.objectStoreNames.contains('finance')) {
          db.createObjectStore('finance', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('syncQueue')) {
          db.createObjectStore('syncQueue', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

function notifySyncQueueChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('dhairya:sync-queue-updated'));
  }
}

export async function enqueueSyncItem(
  entityType: SyncQueueItem['entityType'],
  payload: unknown
): Promise<void> {
  try {
    const db = await getDb();
    const item: SyncQueueItem = {
      id: `${entityType}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      entityType,
      payload,
      queuedAt: new Date().toISOString(),
    };
    await db.put('syncQueue', item);
    notifySyncQueueChanged();
    await requestBackgroundSync();
  } catch {
    // ignore if IndexedDB unavailable
  }
}

export async function getPendingSyncCount(): Promise<number> {
  try {
    const db = await getDb();
    return await db.count('syncQueue');
  } catch {
    return 0;
  }
}

export async function getPendingSyncItems(): Promise<SyncQueueItem[]> {
  try {
    const db = await getDb();
    return (await db.getAll('syncQueue')) as SyncQueueItem[];
  } catch {
    return [];
  }
}

export async function requestBackgroundSync(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const syncMgr = (reg as ServiceWorkerRegistration & {
      sync?: { register: (tag: string) => Promise<void> };
    }).sync;
    if (syncMgr) {
      await syncMgr.register(SYNC_TAG);
    }
  } catch {
    // Background Sync API not supported in all browsers; client online listener handles fallback
  }
}

/**
 * Pushes cached IndexedDB mutations to Express /api/sync.
 * Clears syncQueue ONLY if the server confirms HTTP 200.
 */
export async function pushCachedDataToServer(): Promise<{ syncedCount: number; ok: boolean }> {
  try {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { syncedCount: 0, ok: false };
    }

    const db = await getDb();
    const queuedItems = (await db.getAll('syncQueue')) as SyncQueueItem[];
    if (queuedItems.length === 0) {
      return { syncedCount: 0, ok: true };
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = getMemoryBearerToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch('/api/sync', {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        syncedAt: new Date().toISOString(),
        mutations: queuedItems,
      }),
    });

    if (!res.ok) {
      return { syncedCount: 0, ok: false };
    }

    const count = queuedItems.length;
    await db.clear('syncQueue');
    notifySyncQueueChanged();
    return { syncedCount: count, ok: true };
  } catch {
    return { syncedCount: 0, ok: false };
  }
}

export function getSavedLanguage(): Language {
  try {
    const val = localStorage.getItem(LS_LANG_KEY);
    if (val === 'mr' || val === 'hi' || val === 'en') return val;
  } catch {
    // ignore
  }
  return 'mr';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(LS_LANG_KEY, lang);
  } catch {
    // ignore
  }
}

export function getConsentAccepted(): boolean {
  try {
    return localStorage.getItem(LS_CONSENT_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveConsentAccepted(accepted: boolean): void {
  try {
    if (accepted) {
      localStorage.setItem(LS_CONSENT_KEY, 'true');
    } else {
      localStorage.removeItem(LS_CONSENT_KEY);
    }
  } catch {
    // ignore
  }
}

export const DEFAULT_PROFILE: FarmerProfile = {
  name: '',
  stateId: 'maharashtra',
  districtId: 'pune',
  talukaId: 'junnar',
  villageId: 'junnar_narayangaon',
  villageLocked: true,
  acres: 2,
  experience: '1_5_years',
  goal: 'more_income',
  soilType: 'black',
  soilTestAvailable: false,
  soilPh: 'medium',
  soilNitrogen: 'medium',
  landCondition: 'flat',
  waterSource: 'well',
  waterReliability: 'till_winter',
  irrigationMethod: 'flood',
  machineryAccess: 'rent',
  preferredCrops: [],
  updatedAt: new Date().toISOString(),
};

export async function getFarmerProfile(): Promise<FarmerProfile | null> {
  try {
    const db = await getDb();
    const existing = await db.get('profile', 'current');
    if (existing) return existing as FarmerProfile;
  } catch {
    // fallback
  }
  return null;
}

export async function cacheServerSnapshotToLocal(snapshot: {
  profile: FarmerProfile;
  plans: SavedCropPlan[];
  finance: FinanceEntry[];
}): Promise<void> {
  try {
    const db = await getDb();
    await db.put('profile', snapshot.profile, 'current');
    await db.clear('plans');
    for (const p of snapshot.plans) {
      await db.put('plans', p);
    }
    await db.clear('finance');
    for (const f of snapshot.finance) {
      await db.put('finance', f);
    }
  } catch {
    // ignore
  }
}

export async function saveFarmerProfile(
  profile: FarmerProfile,
  queueSync = true
): Promise<void> {
  const updated: FarmerProfile = { ...profile, updatedAt: new Date().toISOString() };
  try {
    const db = await getDb();
    await db.put('profile', updated, 'current');
    if (queueSync) {
      await enqueueSyncItem('profile', updated);
    }
  } catch {
    // ignore
  }
}

export async function getSavedPlans(): Promise<SavedCropPlan[]> {
  try {
    const db = await getDb();
    const plans = (await db.getAll('plans')) as SavedCropPlan[];
    return plans.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function saveCropPlan(plan: SavedCropPlan): Promise<void> {
  try {
    const db = await getDb();
    await db.put('plans', plan);
    await enqueueSyncItem('plan', plan);
  } catch {
    // ignore
  }
}

export async function deleteCropPlan(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete('plans', id);
    await enqueueSyncItem('delete_plan', { id });
  } catch {
    // ignore
  }
}

export async function getSavedFinanceEntries(): Promise<FinanceEntry[]> {
  try {
    const db = await getDb();
    const items = (await db.getAll('finance')) as FinanceEntry[];
    return items.sort(
      (a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt)
    );
  } catch {
    return [];
  }
}

export async function saveFinanceEntry(entry: FinanceEntry): Promise<void> {
  try {
    const db = await getDb();
    await db.put('finance', entry);
    await enqueueSyncItem('finance', entry);
  } catch {
    // ignore
  }
}

export async function deleteFinanceEntry(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete('finance', id);
    await enqueueSyncItem('delete_finance', { id });
  } catch {
    // ignore
  }
}

export async function getCachedWeather(villageId: string): Promise<VillageWeatherRecord | null> {
  try {
    const db = await getDb();
    const rec = await db.get('weather', villageId);
    return (rec as VillageWeatherRecord) ?? null;
  } catch {
    return null;
  }
}

export async function cacheWeather(record: VillageWeatherRecord): Promise<void> {
  try {
    const db = await getDb();
    await db.put('weather', record);
  } catch {
    // ignore
  }
}

export async function clearSessionLocalCache(): Promise<void> {
  try {
    const db = await getDb();
    await db.clear('profile');
    await db.clear('plans');
    await db.clear('finance');
    await db.clear('weather');
    await db.clear('syncQueue');
    notifySyncQueueChanged();
  } catch {
    // ignore
  }
}

export async function clearAllUserData(): Promise<void> {
  try {
    localStorage.removeItem(LS_CONSENT_KEY);
    localStorage.removeItem(LS_LANG_KEY);
    await clearSessionLocalCache();
  } catch {
    // ignore
  }
}
