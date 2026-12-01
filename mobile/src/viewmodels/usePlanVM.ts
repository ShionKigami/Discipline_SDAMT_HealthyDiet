import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { database } from '../database';
import { RecipeModel } from '../database/models/RecipeModel';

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

const MEAL_NAMES = ['Завтрак', 'Обед', 'Ужин', 'Перекус'];

interface PlanState {
  plan: PlanDay[];
  exclusions: string[];
  targetCalories: number;
  isGenerating: boolean;

  generate: (targetCalories: number, exclusions?: string[]) => Promise<void>;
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

      generate: async (targetCalories, exclusions = []) => {
        set({ isGenerating: true, targetCalories, exclusions });
        try {
          const collection = database.get<RecipeModel>('recipes');
          const all = await collection.query().fetch();
          const filtered = all.filter(
            (r) =>
              !exclusions.some((e) => r.name.toLowerCase().includes(e.toLowerCase()))
          );
          const perMeal = targetCalories / MEAL_NAMES.length;

          const plan: PlanDay[] = [];
          for (let d = 0; d < 7; d++) {
            const meals: PlanMeal[] = [];
            MEAL_NAMES.forEach((mealName, idx) => {
              const candidates = filtered.filter(
                (r) => Math.abs(r.calories - perMeal) < perMeal * 0.6
              );
              const pool = candidates.length > 0 ? candidates : filtered;
              const picked = pool.length > 0 ? pool[(d + idx) % pool.length] : null;
              if (picked) {
                meals.push({
                  meal: mealName,
                  recipeId: picked.id,
                  recipeName: picked.name,
                  calories: picked.calories,
                  protein: picked.protein,
                  fat: picked.fat,
                  carbs: picked.carbs,
                  portionFactor: 1,
                });
              }
            });
            plan.push({ day: d + 1, meals });
          }
          set({ plan });
        } finally {
          set({ isGenerating: false });
        }
      },

      replaceMeal: (dayIndex, mealIndex, recipe) => {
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
                          portionFactor: 1,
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
