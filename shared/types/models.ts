import { Gender, Goal, MealType } from './enums';
import { IRecipeIngredient } from './interfaces';

/**
 * Профиль пользователя (F.01.01).
 */
export interface Profile {
  id: string;
  gender: Gender;
  age: number;
  height: number;
  weight: number;
  activityLevel: number;
  goal: Goal;
  targetCalories?: number;
  targetProtein?: number;
  targetFat?: number;
  targetCarbs?: number;
  targetFiber?: number;
  targetVitamins?: Record<string, number>;
  targetMinerals?: Record<string, number>;
  exclusions?: string[];
  updatedAt: number;
}

/**
 * Продукт (F.05.01, F.05.02).
 */
export interface Food {
  id: string;
  name: string;
  brand?: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber?: number;
  vitamins?: Record<string, number>;
  minerals?: Record<string, number>;
  barcode?: string;
  isGlobal: boolean;
  createdAt: number;
}

/**
 * Рецепт (F.04.01-F.04.03).
 */
export interface Recipe {
  id: string;
  name: string;
  ingredients: IRecipeIngredient[];
  steps?: string;
  totalWeight: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  isPublished: boolean;
  authorId?: string;
  createdAt: number;
}

/**
 * Запись дневника (F.03.01).
 */
export interface DiaryEntry {
  id: string;
  date: string;
  productId?: string;
  recipeId?: string;
  mealType: MealType;
  weight: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  createdAt: number;
}
