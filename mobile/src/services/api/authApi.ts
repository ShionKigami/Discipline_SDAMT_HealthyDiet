import { apiClient, OFFLINE_MODE } from './client';
import { authService, LocalUser } from '../auth/authService';
import { tokenService } from '../auth/tokenService';

export interface AuthApiResult {
  user: LocalUser;
  token: string;
}

export const authApi = {
  async login(email: string, password: string): Promise<AuthApiResult> {
    if (OFFLINE_MODE) {
      return authService.login(email, password);
    }
    const { data } = await apiClient.post('/auth/login', { email, password });
    if (data?.token) await tokenService.saveToken(data.token);
    return data;
  },

  async register(
    email: string,
    password: string,
    profile?: Record<string, any>
  ): Promise<AuthApiResult> {
    if (OFFLINE_MODE) {
      return authService.register(email, password, profile);
    }
    const { data } = await apiClient.post('/auth/register', {
      email,
      password,
      profile,
    });
    if (data?.token) await tokenService.saveToken(data.token);
    return data;
  },

  async me(): Promise<{ user: LocalUser }> {
    if (OFFLINE_MODE) {
      const user = await authService.getCurrentUser();
      if (!user) throw new Error('Not authenticated');
      return { user };
    }
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  async logout(): Promise<void> {
    if (OFFLINE_MODE) {
      return authService.logout();
    }
    await tokenService.removeToken();
    await authService.logout();
  },
};
