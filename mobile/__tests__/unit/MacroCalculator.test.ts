import {
  calculateMacroTargets, sumMacros, scaleMacrosByWeight,
} from '../../src/services/calculations/MacroCalculator';
import { Goal } from '../../src/types';

describe('MacroCalculator', () => {
  it('Распределение БЖУ для MAINTAIN (25/30/45)', () => {
    const r = calculateMacroTargets(2000, Goal.MAINTAIN);
    expect(r.calories).toBe(2000);
    expect(r.protein).toBe(125); // 2000*0.25/4
    expect(r.fat).toBe(67);      // 2000*0.30/9
    expect(r.carbs).toBe(225);   // 2000*0.45/4
  });

  it('Распределение БЖУ для LOSE (30/25/45)', () => {
    const r = calculateMacroTargets(2000, Goal.LOSE);
    expect(r.protein).toBe(150);
    expect(r.fat).toBe(56);
    expect(r.carbs).toBe(225);
  });

  it('sumMacros суммирует КБЖУ', () => {
    const result = sumMacros([
      { calories: 100, protein: 5, fat: 3, carbs: 15 },
      { calories: 200, protein: 10, fat: 6, carbs: 30 },
    ]);
    expect(result.calories).toBe(300);
    expect(result.protein).toBe(15);
  });

  it('scaleMacrosByWeight пересчитывает на порцию', () => {
    const r = scaleMacrosByWeight({ calories: 52, protein: 0.3, fat: 0.2, carbs: 14 }, 150);
    expect(r.calories).toBeCloseTo(78, 1);
    expect(r.carbs).toBeCloseTo(21, 1);
  });
});
