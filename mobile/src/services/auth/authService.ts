import AsyncStorage from '@react-native-async-storage/async-storage';
import { tokenService } from './tokenService';

const USER_KEY = '@sn/auth/user';

export interface LocalUser {
  id: string;
  email: string;
  profile?: Record<string, any>;
}

const generateLocalId = (): string =>
  'local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const generateLocalToken = (): string =>
  'local-token-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

export const authService = {
  async login(email: string, password: string): Promise<{ user: LocalUser; token: string }> {
    if (!email || password.length < 6) {
      throw new Error('Некорректный email или пароль (мин. 6 символов)');
    }

    const existing = await this.getCurrentUser();
    const user: LocalUser =
      existing && existing.email === email
        ? existing
        : { id: generateLocalId(), email };

    const token = generateLocalToken();

    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    await tokenService.saveToken(token);

    return { user, token };
  },

  async register(
    email: string,
    password: string,
    profile?: Record<string, any>
  ): Promise<{ user: LocalUser; token: string }> {
    if (!email || password.length < 6) {
      throw new Error('Некорректный email или пароль (мин. 6 символов)');
    }

    const user: LocalUser = {
      id: generateLocalId(),
      email,
      profile: profile ?? {},
    };
    const token = generateLocalToken();

    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    await tokenService.saveToken(token);

    return { user, token };
  },

  async logout(): Promise<void> {
    await AsyncStorage.removeItem(USER_KEY);
    await tokenService.removeToken();
  },

  async getCurrentUser(): Promise<LocalUser | null> {
    const raw = await AsyncStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  isLocalUser(user: LocalUser | null): boolean {
    return !!user && user.id.startsWith('local-');
  },
};
