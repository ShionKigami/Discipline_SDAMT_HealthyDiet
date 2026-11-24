/**
 * Справочные нормы (F.01.02).
 * Базовые значения для взрослого человека при поддержании веса.
 * В MacroCalculator могут уточняться по полу/возрасту/цели.
 */
export const NUTRIENT_NORMS = {
  fiber: 25, // г
  vitamins: {
    A: 900,   // мкг
    C: 90,    // мг
    D: 15,    // мкг
    B12: 2.4, // мкг
  },
  minerals: {
    iron: 18,      // мг
    calcium: 1000, // мг
    potassium: 3500, // мг
  },
};

/**
 * Распределение БЖУ по цели (используется в MacroCalculator).
 * Значения — доля от общей калорийности.
 */
export const MACRO_RATIOS = {
  lose:     { protein: 0.30, fat: 0.25, carbs: 0.45 },
  maintain: { protein: 0.25, fat: 0.30, carbs: 0.45 },
  gain:     { protein: 0.25, fat: 0.25, carbs: 0.50 },
};
