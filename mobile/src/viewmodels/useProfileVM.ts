import { create } from 'zustand';
import { database } from '../database';
import { ProfileModel } from '../database/models/ProfileModel';

interface ProfileState {
  profile: ProfileModel | null;
  isLoading: boolean;
  load: () => Promise<void>;
  save: (data: Record<string, any>) => Promise<void>;
}

export const useProfileVM = create<ProfileState>((set) => ({
  profile: null,
  isLoading: false,

  load: async () => {
    set({ isLoading: true });
    try {
      const collection = database.get<ProfileModel>('profiles');
      const all = await collection.query().fetch();
      set({ profile: all[0] ?? null });
    } finally {
      set({ isLoading: false });
    }
  },

  save: async (data) => {
    const collection = database.get<ProfileModel>('profiles');
    const all = await collection.query().fetch();
    await database.write(async () => {
      if (all[0]) {
        await all[0].update((p: any) => {
          Object.assign(p, data);
          p.updatedAt = Date.now();
        });
      } else {
        await collection.create((p: any) => {
          Object.assign(p, data);
          p.updatedAt = Date.now();
        });
      }
    });
    await useProfileVM.getState().load();
  },
}));
