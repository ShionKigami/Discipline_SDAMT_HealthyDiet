import { ActivityLevel, DietType, Goal, MealType } from '../types';

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  [ActivityLevel.SEDENTARY]: 'Минимальная',
  [ActivityLevel.LIGHT]: 'Низкая',
  [ActivityLevel.MODERATE]: 'Средняя',
  [ActivityLevel.ACTIVE]: 'Высокая',
  [ActivityLevel.VERY_ACTIVE]: 'Очень высокая',
};

export const GOAL_LABELS: Record<Goal, string> = {
  [Goal.LOSE]: 'Похудение',
  [Goal.MAINTAIN]: 'Поддержание',
  [Goal.GAIN]: 'Набор массы',
};

export const DIET_LABELS: Record<DietType, string> = {
  [DietType.NONE]: 'Без диеты',
  [DietType.VEGETARIAN]: 'Вегетарианство',
  [DietType.GLUTEN_FREE]: 'Без глютена',
  [DietType.LACTOSE_FREE]: 'Без лактозы',
};

export const MEAL_LABELS: Record<string, string> = {
  [MealType.BREAKFAST]: 'Завтрак',
  [MealType.LUNCH]: 'Обед',
  [MealType.DINNER]: 'Ужин',
  [MealType.SNACK]: 'Перекус',
};
