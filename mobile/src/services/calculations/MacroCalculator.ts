import { NUTRIENT_NORMS, MACRO_RATIOS } from '../../constants/nutrients';
import { Goal, ICalcResult } from '../../types';

/**
 * Распределение БЖУ по калориям и цели (F.01.02).
 *  - белок: 4 ккал/г
 *  - жир:   9 ккал/г
 *  - углеводы: 4 ккал/г
 */
export const calculateMacroTargets = (calories: number, goal: Goal): ICalcResult => {
  const ratios = MACRO_RATIOS[goal as keyof typeof MACRO_RATIOS] ?? MACRO_RATIOS.maintain;

  return {
    calories: Math.round(calories),
    protein: Math.round((calories * ratios.protein) / 4),
    fat: Math.round((calories * ratios.fat) / 9),
    carbs: Math.round((calories * ratios.carbs) / 4),
    fiber: NUTRIENT_NORMS.fiber,
    vitamins: { ...NUTRIENT_NORMS.vitamins },
    minerals: { ...NUTRIENT_NORMS.minerals },
  };
};

/**
 * Суммирование КБЖУ по массиву элементов.
 * Универсально: продукты, ингредиенты, записи дневника.
 */
export const sumMacros = (
  items: Array<{ calories: number; protein: number; fat: number; carbs: number }>
): { calories: number; protein: number; fat: number; carbs: number } => {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      fat: acc.fat + item.fat,
      carbs: acc.carbs + item.carbs,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );
};

/**
 * Пересчёт нутриентов по весу порции (F.02.04, F.03.02).
 * Принимает значения на 100 г и вес порции в граммах.
 */
export const scaleMacrosByWeight = (
  per100g: { calories: number; protein: number; fat: number; carbs: number },
  weight: number
): { calories: number; protein: number; fat: number; carbs: number } => {
  const ratio = weight / 100;
  const round = (n: number) => Math.round(n * ratio * 10) / 10;
  return {
    calories: round(per100g.calories),
    protein: round(per100g.protein),
    fat: round(per100g.fat),
    carbs: round(per100g.carbs),
  };
};
