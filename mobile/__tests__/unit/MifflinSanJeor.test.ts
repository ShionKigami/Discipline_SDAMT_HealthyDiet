import { calculateNorms, getCalculationSteps } from '../../src/services/calculations/MifflinSanJeor';
import { ActivityLevel, Gender, Goal } from '../../src/types';

describe('MifflinSanJeor — ТС-01, ТС-06', () => {
  it('ТС-01: мужчина 70кг/170см/25 лет, средняя активность', () => {
    const r = calculateNorms({
      gender: Gender.MALE, age: 25, height: 170, weight: 70,
      activityLevel: ActivityLevel.MODERATE, goal: Goal.MAINTAIN,
    });
    // BMR = 1642.5, TDEE = 2545.875
    expect(r.calories).toBeGreaterThan(2500);
    expect(r.calories).toBeLessThan(2600);
    expect(r.protein).toBeGreaterThan(0);
    expect(r.fat).toBeGreaterThan(0);
    expect(r.carbs).toBeGreaterThan(0);
  });

  it('Женщина при похудении: калорий меньше, чем при поддержании', () => {
    const base = {
      gender: Gender.FEMALE, age: 30, height: 165, weight: 60,
      activityLevel: ActivityLevel.SEDENTARY,
    };
    const lose = calculateNorms({ ...base, goal: Goal.LOSE });
    const maintain = calculateNorms({ ...base, goal: Goal.MAINTAIN });
    expect(lose.calories).toBeLessThan(maintain.calories);
  });

  it('Набор массы: калорий больше, чем при поддержании', () => {
    const base = {
      gender: Gender.MALE, age: 25, height: 175, weight: 70,
      activityLevel: ActivityLevel.MODERATE,
    };
    const gain = calculateNorms({ ...base, goal: Goal.GAIN });
    const maintain = calculateNorms({ ...base, goal: Goal.MAINTAIN });
    expect(gain.calories).toBeGreaterThan(maintain.calories);
  });

  it('ТС-06: getCalculationSteps возвращает промежуточные значения', () => {
    const steps = getCalculationSteps({
      gender: Gender.MALE, age: 25, height: 170, weight: 70,
      activityLevel: ActivityLevel.MODERATE, goal: Goal.MAINTAIN,
    });
    expect(steps.bmr).toBeCloseTo(1642.5, 0);
    expect(steps.tdee).toBeCloseTo(2545.875, 0);
    expect(steps.goalMultiplier).toBe(1);
  });
});
