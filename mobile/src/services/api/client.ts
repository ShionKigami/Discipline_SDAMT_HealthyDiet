import axios from 'axios';

/**
 * Флаг офлайн-режима.
 * - true  — приложение работает без бэкенда (локально)
 * - false — запросы идут на API_URL
 * Переключается ОДНОЙ строкой при появлении бэкенда.
 */
export const OFFLINE_MODE = true;

export const API_URL =
  (typeof process !== 'undefined' && (process as any).env?.API_URL) ||
  'http://localhost:3000/api';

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

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (OFFLINE_MODE) {
      return Promise.reject(new OfflineError());
    }
    return Promise.reject(error);
  }
);
