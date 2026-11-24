import { synchronize } from '@nozbe/watermelondb/sync';
import { database } from '../index';
import { syncApi } from '../../services/api/syncApi';

export const syncDatabase = async (): Promise<void> => {
  try {
    await synchronize({
      database,
      pullChanges: async ({ lastPulledAt }) => {
        return syncApi.pullChanges(lastPulledAt ?? null);
      },
      pushChanges: async ({ changes }) => {
        await syncApi.pushChanges(changes as any);
      },
      migrationsEnabledAtVersion: 1,
    });
  } catch (e) {
    if (__DEV__) {
      console.warn('[Sync] failed (offline mode expected):', e);
    }
  }
};
