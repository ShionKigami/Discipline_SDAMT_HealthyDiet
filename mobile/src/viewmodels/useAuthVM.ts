import { create } from 'zustand';
import { authApi } from '../services/api/authApi';
import { authService, LocalUser } from '../services/auth/authService';
import { getErrorMessage } from '../utils/errors';

interface AuthState {
  user: LocalUser | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    profile?: Record<string, any>
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  setUser: (user: LocalUser | null) => void;
  clearError: () => void;
}

export const useAuthVM = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { user } = await authApi.login(email, password);
      set({ user, isLoading: false });
      return true;
    } catch (e: any) {
      set({
        error: getErrorMessage(e, 'Ошибка входа'),
        isLoading: false,
      });
      return false;
    }
  },

  register: async (email, password, profile) => {
    set({ isLoading: true, error: null });
    try {
      const { user } = await authApi.register(email, password, profile);
      set({ user, isLoading: false });
      return true;
    } catch (e: any) {
      set({
        error: getErrorMessage(e, 'Ошибка регистрации'),
        isLoading: false,
      });
      return false;
    }
  },

  logout: async () => {
    await authService.logout();
    set({ user: null, error: null });
  },

  setUser: (user) => set({ user }),
  clearError: () => set({ error: null }),
}));
