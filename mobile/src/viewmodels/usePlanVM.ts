import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { database } from '../database';
import { RecipeModel } from '../database/models/RecipeModel';
import {
  DietaryRestrictions,
  EMPTY_RESTRICTIONS,
  recipeMatchesRestrictions,
  restrictionKeywords,
} from '../constants/dietaryRestrictions';

export interface PlanMeal {
  meal: string;
  recipeId: string;
  recipeName: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  portionFactor: number;
}

export interface PlanDay {
  day: number;
  meals: PlanMeal[];
}

const MEALS: Array<{ name: string; share: number }> = [
  { name: 'Завтрак', share: 0.25 },
  { name: 'Обед', share: 0.35 },
  { name: 'Ужин', share: 0.3 },
  { name: 'Перекус', share: 0.1 },
];

const MAX_PORTION_GRAMS = 600;

const portionFor = (targetCalories: number, share: number, caloriesPer100g: number): number => {
  const factor = (targetCalories * share) / Math.max(caloriesPer100g, 1);
  const capped = Math.min(factor, MAX_PORTION_GRAMS / 100);
  return Math.max(0.5, Math.round(capped * 10) / 10);
};

interface PlanState {
  plan: PlanDay[];
  exclusions: string[];
  targetCalories: number;
  isGenerating: boolean;

  generate: (
    targetCalories: number,
    exclusions?: string[],
    restrictions?: DietaryRestrictions
  ) => Promise<void>;
  replaceMeal: (dayIndex: number, mealIndex: number, recipe: RecipeModel) => void;
  changePortion: (dayIndex: number, mealIndex: number, factor: number) => void;
  clearPlan: () => void;
}

export const usePlanVM = create<PlanState>()(
  persist(
    (set, get) => ({
      plan: [],
      exclusions: [],
      targetCalories: 2000,
      isGenerating: false,

      generate: async (targetCalories, exclusions = [], restrictions = EMPTY_RESTRICTIONS) => {
        set({ isGenerating: true, targetCalories, exclusions });
        try {
          const collection = database.get<RecipeModel>('recipes');
          const all = await collection.query().fetch();
          const keywords = [
            ...exclusions.map((e) => e.toLowerCase()),
            ...restrictionKeywords(restrictions),
          ].filter(Boolean);
          const filtered = all.filter((r) => {
            if (!recipeMatchesRestrictions(r, restrictions)) return false;
            if (keywords.length === 0) return true;
            const haystack = (
              r.name +
              ' ' +
              (r.ingredients ?? []).map((i) => i.name).join(' ')
            ).toLowerCase();
            return !keywords.some((k) => haystack.includes(k));
          });

          const plan: PlanDay[] = [];
          if (filtered.length > 0) {
            for (let d = 0; d < 7; d++) {
              const used = new Set<string>();
              const meals: PlanMeal[] = [];
              MEALS.forEach((meal, idx) => {
                const mealTarget = targetCalories * meal.share;
                const minDensity = (mealTarget / MAX_PORTION_GRAMS) * 100;
                const dense = filtered.filter((r) => r.calories >= minDensity);
                const pool = dense.length > 0 ? dense : filtered;
                let picked: RecipeModel | null = null;
                for (let k = 0; k < pool.length; k++) {
                  const candidate =
                    pool[(d * MEALS.length + idx * 3 + k) % pool.length];
                  if (!used.has(candidate.id)) {
                    picked = candidate;
                    break;
                  }
                }
                if (picked) {
                  used.add(picked.id);
                  meals.push({
                    meal: meal.name,
                    recipeId: picked.id,
                    recipeName: picked.name,
                    calories: picked.calories,
                    protein: picked.protein,
                    fat: picked.fat,
                    carbs: picked.carbs,
                    portionFactor: portionFor(targetCalories, meal.share, picked.calories),
                  });
                }
              });
              plan.push({ day: d + 1, meals });
            }
          }
          set({ plan });
        } finally {
          set({ isGenerating: false });
        }
      },

      replaceMeal: (dayIndex, mealIndex, recipe) => {
        const { targetCalories } = get();
        const share = MEALS[mealIndex]?.share ?? 0.25;
        const portionFactor = portionFor(targetCalories, share, recipe.calories);
        set((s) => ({
          plan: s.plan.map((day, di) =>
            di !== dayIndex
              ? day
              : {
                  ...day,
                  meals: day.meals.map((m, mi) =>
                    mi !== mealIndex
                      ? m
                      : {
                          ...m,
                          recipeId: recipe.id,
                          recipeName: recipe.name,
                          calories: recipe.calories,
                          protein: recipe.protein,
                          fat: recipe.fat,
                          carbs: recipe.carbs,
                          portionFactor,
                        }
                  ),
                }
          ),
        }));
      },

      changePortion: (dayIndex, mealIndex, factor) => {
        set((s) => ({
          plan: s.plan.map((day, di) =>
            di !== dayIndex
              ? day
              : {
                  ...day,
                  meals: day.meals.map((m, mi) =>
                    mi !== mealIndex ? m : { ...m, portionFactor: factor }
                  ),
                }
          ),
        }));
      },

      clearPlan: () => set({ plan: [], exclusions: [] }),
    }),
    {
      name: 'sn/plan',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        plan: s.plan,
        exclusions: s.exclusions,
        targetCalories: s.targetCalories,
      }),
    }
  )
);
