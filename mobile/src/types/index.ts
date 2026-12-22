/**
 * Локальная копия типов из shared/types/* для mobile/.
 * Синхронизирована с shared/types (Фаза 1).
 * В Фазе 5 (web) можно переключиться на @smart-nutrition/shared alias.
 */

// ---------- enums ----------
export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
}

export enum Goal {
  LOSE = 'lose',
  MAINTAIN = 'maintain',
  GAIN = 'gain',
}

export enum ActivityLevel {
  SEDENTARY = 1.2,
  LIGHT = 1.375,
  MODERATE = 1.55,
  ACTIVE = 1.725,
  VERY_ACTIVE = 1.9,
}

export enum MealType {
  BREAKFAST = 'breakfast',
  LUNCH = 'lunch',
  DINNER = 'dinner',
  SNACK = 'snack',
}

export enum DietType {
  NONE = 'none',
  VEGETARIAN = 'vegetarian',
  GLUTEN_FREE = 'glutenFree',
  LACTOSE_FREE = 'lactoseFree',
}

export enum SearchSection {
  MY_PRODUCTS = 'myProducts',
  MY_RECIPES = 'myRecipes',
  GLOBAL_PRODUCTS = 'globalProducts',
  GLOBAL_RECIPES = 'globalRecipes',
}

// ---------- interfaces ----------
export interface IProfileData {
  gender: Gender;
  age: number;
  height: number;
  weight: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}

export interface ICalcResult {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  vitamins: { A: number; C: number; D: number; B12: number };
  minerals: { iron: number; calcium: number; potassium: number };
}

export interface ICalcExtraConditions {
  dietType?: string;
  dietTypes?: string[];
  allergies?: string[];
  customExclusions?: string[];
  healthIssues?: string[];
  priorityNutrients?: string[];
}

export interface IRecipeIngredient {
  name: string;
  weight: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface ICreateRecipe {
  name: string;
  ingredients: IRecipeIngredient[];
  steps?: string;
  totalWeight: number;
}

export type SearchSort =
  | 'default'
  | 'calories_asc'
  | 'calories_desc'
  | 'protein_desc'
  | 'name_asc';

export interface SearchFilters {
  minCalories?: number;
  maxCalories?: number;
  minProtein?: number;
  maxProtein?: number;
  minFat?: number;
  maxFat?: number;
  minCarbs?: number;
  maxCarbs?: number;
  brand?: string;
  sort?: SearchSort;
}

export interface ISearch {
  query: string;
  section: string;
  minCalories?: number;
  maxCalories?: number;
}
