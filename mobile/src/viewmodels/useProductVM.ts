import { create } from 'zustand';
import { database } from '../database';
import { FoodModel } from '../database/models/FoodModel';
import { productApi, DuplicateCheckResult } from '../services/api/productApi';
import { syncDatabase } from '../database/sync/sync';

interface ProductState {
  isSaving: boolean;
  checkDuplicate: (name: string) => Promise<DuplicateCheckResult>;
  addProduct: (data: {
    name: string;
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
    fiber?: number;
    brand?: string;
    barcode?: string;
  }) => Promise<FoodModel | null>;
}

export const useProductVM = create<ProductState>((set) => ({
  isSaving: false,

  checkDuplicate: async (name) => {
    if (!name.trim()) return { exists: false, candidates: [] };
    return productApi.checkDuplicate(name);
  },

  addProduct: async (data) => {
    if (!data.name.trim() || data.calories < 0) return null;
    set({ isSaving: true });
    try {
      const collection = database.get<FoodModel>('products');
      let created: FoodModel | null = null;
      await database.write(async () => {
        created = await collection.create((p: any) => {
          p.name = data.name.trim();
          p.calories = data.calories;
          p.protein = data.protein;
          p.fat = data.fat;
          p.carbs = data.carbs;
          p.fiber = data.fiber ?? 0;
          p.brand = data.brand || undefined;
          p.barcode = data.barcode || undefined;
          p.isGlobal = false;
          p.createdAt = Date.now();
        });
      });
      void syncDatabase();
      return created;
    } finally {
      set({ isSaving: false });
    }
  },
}));
