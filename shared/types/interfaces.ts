import { Gender, Goal, ActivityLevel, MealType } from './enums';

/**
 * Данные профиля для расчёта норм (F.01.01).
 */
export interface IProfileData {
  gender: Gender;
  age: number;
  height: number;
  weight: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}

/**
 * Результат расчёта норм (F.01.02).
 */
export interface ICalcResult {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  vitamins: {
    A: number;
    C: number;
    D: number;
    B12: number;
  };
  minerals: {
    iron: number;
    calcium: number;
    potassium: number;
  };
}

/**
 * Дополнительные условия расчёта (ВИ 1).
 */
export interface ICalcExtraConditions {
  dietType?: string;
  healthIssues?: string[];
  priorityNutrients?: string[];
}

/**
 * Запись в дневнике (F.03.01).
 */
export interface IDiary {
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

/**
 * Одно блюдо в плане (F.02.01).
 */
export interface IPlanMeal {
  mealType: MealType;
  recipeId: string;
  portionFactor: number;
}

/**
 * День плана питания (F.02.01).
 */
export interface IPlanDay {
  day: number;
  meals: IPlanMeal[];
}

/**
 * Полный план на неделю (F.02.01).
 */
export interface IPlanGen {
  days: IPlanDay[];
  targetCalories: number;
  exclusions: string[];
}

/**
 * Ингредиент рецепта (F.04.01).
 */
export interface IRecipeIngredient {
  name: string;
  weight: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

/**
 * Черновик рецепта (F.04.01).
 */
export interface ICreateRecipe {
  name: string;
  ingredients: IRecipeIngredient[];
  steps?: string;
  totalWeight: number;
}

/**
 * Параметры поиска (F.06.01).
 */
export interface ISearch {
  query: string;
  section: string;
  minCalories?: number;
cat > shared/types/interfaces.ts <<'EOF'
import { Gender, Goal, ActivityLevel, MealType } from './enums';

/**
 * Данные профиля для расчёта норм (F.01.01).
 */
export interface IProfileData {
  gender: Gender;
  age: number;
  height: number;
  weight: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}

/**
 * Результат расчёта норм (F.01.02).
 */
export interface ICalcResult {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber: number;
  vitamins: {
    A: number;
    C: number;
    D: number;
    B12: number;
  };
  minerals: {
    iron: number;
    calcium: number;
    potassium: number;
  };
}

/**
 * Дополнительные условия расчёта (ВИ 1).
 */
export interface ICalcExtraConditions {
  dietType?: string;
  healthIssues?: string[];
  priorityNutrients?: string[];
}

/**
 * Запись в дневнике (F.03.01).
 */
export interface IDiary {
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

/**
 * Одно блюдо в плане (F.02.01).
 */
export interface IPlanMeal {
  mealType: MealType;
  recipeId: string;
  portionFactor: number;
}

/**
 * День плана питания (F.02.01).
 */
export interface IPlanDay {
  day: number;
  meals: IPlanMeal[];
}

/**
 * Полный план на неделю (F.02.01).
 */
export interface IPlanGen {
  days: IPlanDay[];
  targetCalories: number;
  exclusions: string[];
}

/**
 * Ингредиент рецепта (F.04.01).
 */
export interface IRecipeIngredient {
  name: string;
  weight: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

/**
 * Черновик рецепта (F.04.01).
 */
export interface ICreateRecipe {
  name: string;
  ingredients: IRecipeIngredient[];
  steps?: string;
  totalWeight: number;
}

/**
 * Параметры поиска (F.06.01).
 */
export interface ISearch {
  query: string;
  section: string;
  minCalories?: number;
  maxCalories?: number;
}
