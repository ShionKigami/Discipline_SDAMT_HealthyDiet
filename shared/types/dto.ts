import { IProfileData, ICalcResult, IRecipeIngredient } from './interfaces';

/**
 * Запрос на вход (S.01).
 */
export interface LoginDto {
  email: string;
  password: string;
}

/**
 * Запрос на регистрацию (F.01.01, S.01).
 */
export interface RegisterDto extends LoginDto {
  profile: IProfileData;
}

/**
 * Ответ на вход/регистрацию.
 */
export interface AuthResponseDto {
  user: {
    id: string;
    email: string;
    profile?: IProfileData;
    targets?: ICalcResult;
  };
  token: string;
}

/**
 * Ответ /auth/me - проверка токена.
 */
export interface MeResponseDto {
  user: {
    id: string;
    email: string;
    profile?: IProfileData;
    targets?: ICalcResult;
  };
}

/**
 * Изменения для синхронизации WatermelonDB (RL.02, S.03).
 */
export interface SyncChangesDto {
  [tableName: string]: {
    created: any[];
    updated: any[];
    deleted: string[];
  };
}

/**
 * Ответ /sync/pull.
 */
export interface SyncPullResponseDto {
  changes: SyncChangesDto;
  timestamp: number;
}

/**
 * Запрос /sync/push.
 */
export interface SyncPushRequestDto {
  changes: SyncChangesDto;
}

/**
 * Публикация рецепта в общую базу (ВИ 5, шаг 10).
 */
export interface PublishRecipeDto {
  name: string;
  ingredients: IRecipeIngredient[];
  steps?: string;
  totalWeight: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

/**
 * Проверка уникальности продукта (F.05.02).
 */
export interface CheckDuplicateResponseDto {
  exists: boolean;
  candidates: Array<{
    id: string;
    name: string;
    brand?: string;
  }>;
}
