import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getPendingSyncCount,
  pushCachedDataToServer,
  requestBackgroundSync,
} from '../services/storageService';
import { deriveSyncStatus, SyncIndicatorState } from '../utils/syncStatus';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncToast, setSyncToast] = useState<'idle' | 'syncing' | 'synced'>('idle');
  const [pendingCount, setPendingCount] = useState<number>(0);
  const hideTimerRef = useRef<number | null>(null);

  const refreshPendingCount = useCallback(async () => {
    const count = await getPendingSyncCount();
    setPendingCount(count);
  }, []);

  const showSyncedToast = useCallback(() => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }
    setSyncToast('synced');
    hideTimerRef.current = window.setTimeout(() => {
      setSyncToast('idle');
    }, 3200);
  }, []);

  const triggerSync = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    setSyncToast('syncing');

    let handledBySw = false;
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      try {
        await requestBackgroundSync();
        const reg = await navigator.serviceWorker.ready;
        if (reg.active) {
          reg.active.postMessage({ type: 'TRIGGER_SYNC' });
          handledBySw = true;
        }
      } catch {
        handledBySw = false;
      }
    }

    if (!handledBySw) {
      const res = await pushCachedDataToServer();
      await refreshPendingCount();
      if (res.ok) {
        showSyncedToast();
      } else {
        setSyncToast('idle');
      }
    } else {
      // Safety fallback if SW message takes longer than 1.2s
      window.setTimeout(async () => {
        const res = await pushCachedDataToServer();
        await refreshPendingCount();
        if (res.ok) {
          showSyncedToast();
        } else {
          setSyncToast('idle');
        }
      }, 900);
    }
  }, [refreshPendingCount, showSyncedToast]);

  useEffect(() => {
    refreshPendingCount();

    const handleOnline = () => {
      setIsOnline(true);
      void triggerSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setSyncToast('idle');
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };

    const handleQueueUpdated = () => {
      void refreshPendingCount();
    };

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'DHAIRYA_SYNC_COMPLETE') {
        void refreshPendingCount();
        showSyncedToast();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('dhairya:sync-queue-updated', handleQueueUpdated);
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('dhairya:sync-queue-updated', handleQueueUpdated);
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [refreshPendingCount, showSyncedToast, triggerSync]);

  const syncStatus: SyncIndicatorState = deriveSyncStatus(isOnline, syncToast, pendingCount);

  return { isOnline, syncToast, pendingCount, syncStatus, triggerSync };
}
