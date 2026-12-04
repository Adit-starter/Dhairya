/// <reference lib="webworker" />
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';
import { openDB } from 'idb';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

interface BackgroundSyncEvent extends ExtendableEvent {
  tag: string;
}

const DB_NAME = 'dhairya_offline_db';
const DB_VERSION = 3;
const SYNC_TAG = 'dhairya-offline-sync';

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST || []);

registerRoute(
  /^https:\/\/fonts\.googleapis\.com\/.*/i,
  new CacheFirst({
    cacheName: 'google-fonts-cache',
    plugins: [
      new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  })
);

registerRoute(
  /^https:\/\/fonts\.gstatic\.com\/.*/i,
  new CacheFirst({
    cacheName: 'gstatic-fonts-cache',
    plugins: [
      new ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  })
);

async function pushIndexedDbToServer(): Promise<{ syncedCount: number; ok: boolean }> {
  try {
    const db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(upgradeDb) {
        if (!upgradeDb.objectStoreNames.contains('profile')) {
          upgradeDb.createObjectStore('profile');
        }
        if (!upgradeDb.objectStoreNames.contains('plans')) {
          upgradeDb.createObjectStore('plans', { keyPath: 'id' });
        }
        if (!upgradeDb.objectStoreNames.contains('weather')) {
          upgradeDb.createObjectStore('weather', { keyPath: 'villageId' });
        }
        if (!upgradeDb.objectStoreNames.contains('finance')) {
          upgradeDb.createObjectStore('finance', { keyPath: 'id' });
        }
        if (!upgradeDb.objectStoreNames.contains('syncQueue')) {
          upgradeDb.createObjectStore('syncQueue', { keyPath: 'id' });
        }
      },
    });

    const queuedItems = await db.getAll('syncQueue');
    if (queuedItems.length === 0) {
      return { syncedCount: 0, ok: true };
    }

    const res = await fetch('/api/sync', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        syncedAt: new Date().toISOString(),
        mutations: queuedItems,
      }),
    });

    if (!res.ok) {
      return { syncedCount: 0, ok: false };
    }

    const syncedCount = queuedItems.length;
    await db.clear('syncQueue');
    return { syncedCount, ok: true };
  } catch {
    return { syncedCount: 0, ok: false };
  }
}

async function notifyClientsOfSync(syncedCount: number): Promise<void> {
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage({
      type: 'DHAIRYA_SYNC_COMPLETE',
      syncedCount,
      syncedAt: new Date().toISOString(),
    });
  }
}

self.addEventListener('sync', (event: Event) => {
  const syncEvent = event as BackgroundSyncEvent;
  if (syncEvent.tag === SYNC_TAG) {
    syncEvent.waitUntil(
      (async () => {
        const result = await pushIndexedDbToServer();
        if (result.ok) {
          await notifyClientsOfSync(result.syncedCount);
        }
      })()
    );
  }
});

self.addEventListener('message', (event: ExtendableMessageEvent) => {
  if (event.data && event.data.type === 'TRIGGER_SYNC') {
    event.waitUntil(
      (async () => {
        const result = await pushIndexedDbToServer();
        if (result.ok) {
          await notifyClientsOfSync(result.syncedCount);
        }
      })()
    );
  }
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
