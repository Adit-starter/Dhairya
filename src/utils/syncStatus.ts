export type SyncIndicatorState = 'offline' | 'pending' | 'syncing' | 'synced' | 'online';

export function deriveSyncStatus(
  isOnline: boolean,
  syncToast: 'idle' | 'syncing' | 'synced',
  pendingCount: number
): SyncIndicatorState {
  if (!isOnline) return 'offline';
  if (syncToast === 'syncing') return 'syncing';
  if (syncToast === 'synced') return 'synced';
  if (pendingCount > 0) return 'pending';
  return 'online';
}
