/**
 * Пол пользователя (F.01.01).
 * Влияет на формулу BMR: +5 для мужчин, -161 для женщин.
 */
export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
}

/**
 * Цель пользователя (F.01.01).
 *  - LOSE - похудение (дефицит 20%)
 *  - MAINTAIN - поддержание веса
 *  - GAIN - набор массы (профицит 15%)
 */
export enum Goal {
  LOSE = 'lose',
  MAINTAIN = 'maintain',
  GAIN = 'gain',
}

/**
 * Уровень физической активности (F.01.01).
 * Числовые значения - коэффициенты для формулы TDEE.
 */
export enum ActivityLevel {
  SEDENTARY = 1.2,
  LIGHT = 1.375,
  MODERATE = 1.55,
  ACTIVE = 1.725,
  VERY_ACTIVE = 1.9,
}

/**
 * Тип приёма пищи (F.02.01, F.03.01).
 */
export enum MealType {
  BREAKFAST = 'breakfast',
  LUNCH = 'lunch',
  DINNER = 'dinner',
  SNACK = 'snack',
}

/**
 * Тип диеты (ВИ 1, доп. условия; F.02.02).
 */
export enum DietType {
  NONE = 'none',
  VEGETARIAN = 'vegetarian',
  GLUTEN_FREE = 'glutenFree',
  LACTOSE_FREE = 'lactoseFree',
}

/**
 * Раздел поиска (ВИ 4).
 */
export enum SearchSection {
  MY_PRODUCTS = 'myProducts',
  MY_RECIPES = 'myRecipes',
  GLOBAL_PRODUCTS = 'globalProducts',
  GLOBAL_RECIPES = 'globalRecipes',
}
