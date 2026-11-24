import { IRecipeIngredient } from '../../types';

export interface RecipeNorms {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

/**
 * Расчёт КБЖУ рецепта на 100 г (F.04.02).
 *  - Ингредиенты заданы с КБЖУ на 100 г.
 *  - Сумма умножается на (вес ингредиента / 100).
 *  - Итог делится на totalWeight / 100 → значения на 100 г готового блюда.
 */
export const calculateRecipeNorms = (
  ingredients: IRecipeIngredient[],
  totalWeight: number
): RecipeNorms => {
  const total = ingredients.reduce(
    (acc, ing) => {
      const ratio = ing.weight / 100;
      return {
        calories: acc.calories + ing.calories * ratio,
        protein: acc.protein + ing.protein * ratio,
        fat: acc.fat + ing.fat * ratio,
        carbs: acc.carbs + ing.carbs * ratio,
      };
    },
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );

  const factor = totalWeight > 0 ? 100 / totalWeight : 1;

  return {
    calories: Math.round(total.calories * factor),
    protein: Math.round(total.protein * factor),
    fat: Math.round(total.fat * factor),
    carbs: Math.round(total.carbs * factor),
  };
};

/**
 * КБЖУ на одну порцию (для отображения в карточке рецепта).
 */
export const calculatePerServing = (
  norms: RecipeNorms,
  totalWeight: number,
  servingSize: number
): RecipeNorms => {
  if (totalWeight <= 0 || servingSize <= 0) return norms;
  const factor = servingSize / 100;
  return {
    calories: Math.round(norms.calories * factor),
    protein: Math.round(norms.protein * factor),
    fat: Math.round(norms.fat * factor),
    carbs: Math.round(norms.carbs * factor),
  };
};
