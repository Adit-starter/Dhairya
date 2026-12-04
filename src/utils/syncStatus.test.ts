import test from 'node:test';
import assert from 'node:assert/strict';
import { deriveSyncStatus } from './syncStatus';

test('deriveSyncStatus prioritizes offline over pending count', () => {
  assert.equal(deriveSyncStatus(false, 'idle', 3), 'offline');
  assert.equal(deriveSyncStatus(false, 'syncing', 0), 'offline');
});

test('deriveSyncStatus reflects syncing, synced, pending, and online states', () => {
  assert.equal(deriveSyncStatus(true, 'syncing', 2), 'syncing');
  assert.equal(deriveSyncStatus(true, 'synced', 0), 'synced');
  assert.equal(deriveSyncStatus(true, 'idle', 2), 'pending');
  assert.equal(deriveSyncStatus(true, 'idle', 0), 'online');
});
