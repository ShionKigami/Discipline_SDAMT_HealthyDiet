import { create } from 'zustand';
import { database } from '../database';
import { DiaryEntryModel } from '../database/models/DiaryEntryModel';
import { FoodModel } from '../database/models/FoodModel';
import { RecipeModel } from '../database/models/RecipeModel';
import { scaleMacrosByWeight } from '../services/calculations/MacroCalculator';

interface DiaryState {
  entries: DiaryEntryModel[];
  currentDate: string;
  isLoading: boolean;

  loadEntries: (date: string) => Promise<void>;
  addProduct: (
    product: FoodModel,
    weight: number,
    date: string,
    mealType?: string
  ) => Promise<void>;
  addRecipe: (
    recipe: RecipeModel,
    weight: number,
    date: string,
    mealType?: string
  ) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
}

export const useDiaryVM = create<DiaryState>((set, get) => ({
  entries: [],
  currentDate: '',
  isLoading: false,

  loadEntries: async (date) => {
    set({ isLoading: true, currentDate: date });
    try {
      const collection = database.get<DiaryEntryModel>('diary_entries');
      const all = await collection.query().fetch();
      set({ entries: all.filter((e) => e.date === date) });
    } finally {
      set({ isLoading: false });
    }
  },

  addProduct: async (product, weight, date, mealType = 'snack') => {
    const macros = scaleMacrosByWeight(
      {
        calories: product.calories,
        protein: product.protein,
        fat: product.fat,
        carbs: product.carbs,
      },
      weight
    );
    const collection = database.get<DiaryEntryModel>('diary_entries');
    await database.write(async () => {
      await collection.create((e: any) => {
        e.date = date;
        e.productId = product.id;
        e.mealType = mealType;
        e.weight = weight;
        e.calories = macros.calories;
        e.protein = macros.protein;
        e.fat = macros.fat;
        e.carbs = macros.carbs;
        e.createdAt = Date.now();
      });
    });
    await get().loadEntries(date);
  },

  addRecipe: async (recipe, weight, date, mealType = 'snack') => {
    const macros = scaleMacrosByWeight(
      {
        calories: recipe.calories,
        protein: recipe.protein,
        fat: recipe.fat,
        carbs: recipe.carbs,
      },
      weight
    );
    const collection = database.get<DiaryEntryModel>('diary_entries');
    await database.write(async () => {
      await collection.create((e: any) => {
        e.date = date;
        e.recipeId = recipe.id;
        e.mealType = mealType;
        e.weight = weight;
        e.calories = macros.calories;
        e.protein = macros.protein;
        e.fat = macros.fat;
        e.carbs = macros.carbs;
        e.createdAt = Date.now();
      });
    });
    await get().loadEntries(date);
  },

  removeEntry: async (id) => {
    const collection = database.get<DiaryEntryModel>('diary_entries');
    await database.write(async () => {
      const entry = await collection.find(id);
      await entry.destroyPermanently();
    });
    const date = get().currentDate;
    if (date) await get().loadEntries(date);
  },
}));
