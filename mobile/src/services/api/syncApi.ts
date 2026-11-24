import { apiClient, OFFLINE_MODE } from './client';

export interface SyncChanges {
  [tableName: string]: {
    created: any[];
    updated: any[];
    deleted: string[];
  };
}

export interface PullResult {
  changes: SyncChanges;
  timestamp: number;
}

const emptyChanges = (): SyncChanges => ({});

export const syncApi = {
  async pullChanges(lastPulledAt: number | null): Promise<PullResult> {
    if (OFFLINE_MODE) {
      return { changes: emptyChanges(), timestamp: Date.now() };
    }
    const { data } = await apiClient.get('/sync/pull', {
      params: { lastPulledAt: lastPulledAt ?? 0 },
    });
    return {
      changes: data.changes ?? emptyChanges(),
      timestamp: data.timestamp ?? Date.now(),
    };
  },

  async pushChanges(changes: SyncChanges): Promise<void> {
    if (OFFLINE_MODE) {
      return;
    }
    await apiClient.post('/sync/push', { changes });
  },
};
