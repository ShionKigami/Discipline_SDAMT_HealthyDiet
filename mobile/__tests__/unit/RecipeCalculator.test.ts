import { calculateRecipeNorms, calculatePerServing } from '../../src/services/calculations/RecipeCalculator';
import { IRecipeIngredient } from '../../src/types';

describe('RecipeCalculator — ТС-04', () => {
  const ingredients: IRecipeIngredient[] = [
    { name: 'Яблоко', weight: 100, calories: 52, protein: 0.3, fat: 0.2, carbs: 14 },
    { name: 'Йогурт', weight: 100, calories: 60, protein: 3, fat: 3, carbs: 5 },
    { name: 'Банан', weight: 100, calories: 89, protein: 1, fat: 0.3, carbs: 23 },
  ];

  it('ТС-04: КБЖУ на 100г готового блюда', () => {
    const r = calculateRecipeNorms(ingredients, 300);
    // (52+60+89) / 3 = 67 ккал
    expect(r.calories).toBeCloseTo(67, 0);
    expect(r.protein).toBeGreaterThan(0);
  });

  it('Выход меньше суммы весов — КБЖУ на 100г выше', () => {
    const r = calculateRecipeNorms(ingredients, 200);
    expect(r.calories).toBeGreaterThan(67);
  });

  it('calculatePerServing на порцию 150г', () => {
    const norms = calculateRecipeNorms(ingredients, 300);
    const serving = calculatePerServing(norms, 300, 150);
    expect(Math.abs(serving.calories - norms.calories * 1.5)).toBeLessThanOrEqual(1);
  });
});
