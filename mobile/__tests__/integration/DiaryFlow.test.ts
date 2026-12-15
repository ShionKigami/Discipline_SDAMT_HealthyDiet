import { scaleMacrosByWeight, sumMacros } from '../../src/services/calculations/MacroCalculator';
import { formatDate } from '../../src/utils/formatters';

describe('DiaryFlow (integration) — ТС-03', () => {
  it('ТС-03: добавление «Яблоко 150 г» — КБЖУ пересчитано', () => {
    const apple = { calories: 52, protein: 0.3, fat: 0.2, carbs: 14 };
    const macros = scaleMacrosByWeight(apple, 150);
    expect(macros.calories).toBeCloseTo(78, 1);
    expect(macros.carbs).toBeCloseTo(21, 1);
  });

  it('Суммирование нескольких записей за день', () => {
    const today = formatDate(new Date());
    const entries = [
      { date: today, ...scaleMacrosByWeight({ calories: 52, protein: 0.3, fat: 0.2, carbs: 14 }, 150) },
      { date: today, ...scaleMacrosByWeight({ calories: 89, protein: 1.1, fat: 0.3, carbs: 23 }, 100) },
    ];
    const totals = sumMacros(entries);
    // 78 + 89 = 167
    expect(totals.calories).toBeCloseTo(167, 0);
    expect(totals.carbs).toBeCloseTo(44, 0);
  });

  it('Запись содержит дату в формате YYYY-MM-DD', () => {
    const today = formatDate(new Date());
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
