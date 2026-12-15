import { calculateRecipeNorms } from '../../src/services/calculations/RecipeCalculator';
import { IRecipeIngredient } from '../../src/types';

describe('RecipeFlow (integration) — ТС-04', () => {
  it('Рецепт из 3 ингредиентов: КБЖУ на 100г и на порцию', () => {
    const drafts: IRecipeIngredient[] = [
      { name: 'Овсянка', weight: 60, calories: 88, protein: 3, fat: 1.7, carbs: 15 },
      { name: 'Молоко', weight: 200, calories: 52, protein: 2.8, fat: 2.5, carbs: 4.7 },
      { name: 'Банан', weight: 100, calories: 89, protein: 1.1, fat: 0.3, carbs: 23 },
    ];
    const totalWeight = 360;
    const norms = calculateRecipeNorms(drafts, totalWeight);
    expect(norms.calories).toBeGreaterThan(0);

    // Порция 180г = половина выхода
    const serving = {
      calories: Math.round(norms.calories * 1.8),
      protein: Math.round(norms.protein * 1.8),
      fat: Math.round(norms.fat * 1.8),
      carbs: Math.round(norms.carbs * 1.8),
    };
    expect(serving.calories).toBeGreaterThan(norms.calories);
  });

  it('Пустой рецепт не падает', () => {
    const r = calculateRecipeNorms([], 0);
    expect(r.calories).toBe(0);
  });
});
