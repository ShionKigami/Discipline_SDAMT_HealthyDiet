import { Gender, Goal, IProfileData, ICalcResult } from '../../types';
import { calculateMacroTargets } from './MacroCalculator';

/**
 * Расчёт суточной нормы калорий по формуле Миффлина-Сан-Жеора (F.01.02).
 *  BMR = 10×вес + 6.25×рост − 5×возраст + (5 для М / −161 для Ж)
 *  TDEE = BMR × activityLevel
 *  Корректировка под цель: LOSE ×0.8, GAIN ×1.15, MAINTAIN ×1.0
 */
export const calculateNorms = (data: IProfileData): ICalcResult => {
  const base = 10 * data.weight + 6.25 * data.height - 5 * data.age;
  const genderOffset = data.gender === Gender.MALE ? 5 : -161;
  const bmr = base + genderOffset;

  let calories = bmr * data.activityLevel;

  if (data.goal === Goal.LOSE) calories *= 0.8;
  else if (data.goal === Goal.GAIN) calories *= 1.15;

  return calculateMacroTargets(calories, data.goal);
};

/**
 * Промежуточные значения для «Как рассчитано?» (F.01.04, U.01.06).
 */
export const getCalculationSteps = (data: IProfileData) => {
  const base = 10 * data.weight + 6.25 * data.height - 5 * data.age;
  const genderOffset = data.gender === Gender.MALE ? 5 : -161;
  const bmr = base + genderOffset;
  const tdee = bmr * data.activityLevel;

  let goalMultiplier = 1;
  if (data.goal === Goal.LOSE) goalMultiplier = 0.8;
  else if (data.goal === Goal.GAIN) goalMultiplier = 1.15;

  return {
    base,
    genderOffset,
    bmr,
    tdee,
    goalMultiplier,
    final: tdee * goalMultiplier,
  };
};
