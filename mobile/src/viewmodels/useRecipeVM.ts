import { create } from 'zustand';
import { database } from '../database';
import { RecipeModel } from '../database/models/RecipeModel';
import { calculateRecipeNorms } from '../services/calculations/RecipeCalculator';
import { recipeApi } from '../services/api/recipeApi';
import { syncDatabase } from '../database/sync/sync';
import { IRecipeIngredient } from '../types';

interface RecipeState {
  drafts: IRecipeIngredient[];
  myRecipes: RecipeModel[];
  isSaving: boolean;
  isPublishing: boolean;

  addIngredient: (ing: IRecipeIngredient) => void;
  removeIngredient: (index: number) => void;
  clearDraft: () => void;
  saveRecipe: (name: string, steps: string, totalWeight: number) => Promise<RecipeModel | null>;
  publishRecipe: (name: string, steps: string, totalWeight: number) => Promise<void>;
  loadMyRecipes: () => Promise<void>;
}

export const useRecipeVM = create<RecipeState>((set, get) => ({
  drafts: [],
  myRecipes: [],
  isSaving: false,
  isPublishing: false,

  addIngredient: (ing) => set((s) => ({ drafts: [...s.drafts, ing] })),
  removeIngredient: (index) => set((s) => ({ drafts: s.drafts.filter((_, i) => i !== index) })),
  clearDraft: () => set({ drafts: [] }),

  saveRecipe: async (name, steps, totalWeight) => {
    if (!name.trim() || get().drafts.length === 0 || totalWeight <= 0) return null;
    set({ isSaving: true });
    try {
      const norms = calculateRecipeNorms(get().drafts, totalWeight);
      const collection = database.get<RecipeModel>('recipes');
      let created: RecipeModel | null = null;
      await database.write(async () => {
        created = await collection.create((r: any) => {
          r.name = name.trim();
          r.ingredientsRaw = JSON.stringify(get().drafts);
          r.steps = steps;
          r.totalWeight = totalWeight;
          r.calories = norms.calories;
          r.protein = norms.protein;
          r.fat = norms.fat;
          r.carbs = norms.carbs;
          r.isPublished = false;
          r.createdAt = Date.now();
        });
      });
      set({ drafts: [] });
      void syncDatabase();
      return created;
    } finally {
      set({ isSaving: false });
    }
  },

  publishRecipe: async (name, steps, totalWeight) => {
    if (!name.trim() || get().drafts.length === 0 || totalWeight <= 0) return;
    set({ isPublishing: true });
    try {
      const norms = calculateRecipeNorms(get().drafts, totalWeight);
      await recipeApi.publishRecipe({
        name: name.trim(),
        ingredients: get().drafts,
        steps,
        totalWeight,
        calories: norms.calories,
        protein: norms.protein,
        fat: norms.fat,
        carbs: norms.carbs,
      });
      set({ drafts: [] });
      void syncDatabase();
    } finally {
      set({ isPublishing: false });
    }
  },

  loadMyRecipes: async () => {
    const collection = database.get<RecipeModel>('recipes');
    const all = await collection.query().fetch();
    set({ myRecipes: all });
  },
}));
