import { create } from 'zustand';
import { database } from '../database';
import { DiaryEntryModel } from '../database/models/DiaryEntryModel';
import { FoodModel } from '../database/models/FoodModel';
import { RecipeModel } from '../database/models/RecipeModel';
import { scaleMacrosByWeight } from '../services/calculations/MacroCalculator';
import { syncDatabase } from '../database/sync/sync';

interface DiaryState {
  entries: DiaryEntryModel[];
  entryTitles: Record<string, string>;
  currentDate: string;
  isLoading: boolean;

  loadEntries: (date: string) => Promise<void>;
  addProduct: (product: FoodModel, weight: number, date: string, mealType?: string) => Promise<void>;
  addRecipe: (recipe: RecipeModel, weight: number, date: string, mealType?: string) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
}

export const useDiaryVM = create<DiaryState>((set, get) => ({
  entries: [],
  entryTitles: {},
  currentDate: '',
  isLoading: false,

  loadEntries: async (date) => {
    set({ isLoading: true, currentDate: date });
    try {
      const collection = database.get<DiaryEntryModel>('diary_entries');
      const all = await collection.query().fetch();
      const dayEntries = all.filter((e) => e.date === date);

      const [products, recipes] = await Promise.all([
        database.get<FoodModel>('products').query().fetch(),
        database.get<RecipeModel>('recipes').query().fetch(),
      ]);
      const productNames = new Map(products.map((p) => [p.id, p.name]));
      const recipeNames = new Map(recipes.map((r) => [r.id, r.name]));
      const entryTitles: Record<string, string> = {};
      dayEntries.forEach((e) => {
        entryTitles[e.id] =
          (e.productId && productNames.get(e.productId)) ||
          (e.recipeId && recipeNames.get(e.recipeId)) ||
          'Запись';
      });

      set({ entries: dayEntries, entryTitles });
    } finally {
      set({ isLoading: false });
    }
  },

  addProduct: async (product, weight, date, mealType = 'snack') => {
    const macros = scaleMacrosByWeight(
      { calories: product.calories, protein: product.protein, fat: product.fat, carbs: product.carbs },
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
    void syncDatabase();
  },

  addRecipe: async (recipe, weight, date, mealType = 'snack') => {
    const macros = scaleMacrosByWeight(
      { calories: recipe.calories, protein: recipe.protein, fat: recipe.fat, carbs: recipe.carbs },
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
    void syncDatabase();
  },

  removeEntry: async (id) => {
    const collection = database.get<DiaryEntryModel>('diary_entries');
    await database.write(async () => {
      const entry = await collection.find(id);
      await entry.destroyPermanently();
    });
    const date = get().currentDate;
    if (date) await get().loadEntries(date);
    void syncDatabase();
  },
}));
