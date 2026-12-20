import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

declare const __API_URL__: string | undefined;

export const OFFLINE_MODE = false;

export const API_URL =
  (typeof __API_URL__ !== 'undefined' && __API_URL__) ||
  (typeof process !== 'undefined' && (process as any).env?.API_URL) ||
  'http://localhost:3000/api';

const TOKEN_KEY = '@sn/auth/token';

export class OfflineError extends Error {
  constructor(message = 'Offline mode: network call blocked') {
    super(message);
    this.name = 'OfflineError';
  }
}

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Автоматически подставляем токен в Authorization
apiClient.interceptors.request.use(async (config) => {
  if (OFFLINE_MODE) return config;
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (OFFLINE_MODE) {
      return Promise.reject(new OfflineError());
    }
    return Promise.reject(error);
  }
);
