import { apiClient, OFFLINE_MODE } from './client';
import { database } from '../../database';
import { FoodModel } from '../../database/models/FoodModel';

export interface DuplicateCheckResult {
  exists: boolean;
  candidates: Array<{ id: string; name: string; brand?: string }>;
}

export const productApi = {
  async checkDuplicate(name: string): Promise<DuplicateCheckResult> {
    if (OFFLINE_MODE) {
      const collection = database.get<FoodModel>('products');
      const all = await collection.query().fetch();
      const lowered = name.trim().toLowerCase();
      const candidates = all
        .filter((p) => p.name.trim().toLowerCase() === lowered)
        .map((p) => ({ id: p.id, name: p.name, brand: p.brand }));
      return { exists: candidates.length > 0, candidates };
    }
    const { data } = await apiClient.get('/products/check', {
      params: { name },
    });
    return data;
  },

  async search(
    query: string,
    filters?: { minCalories?: number; maxCalories?: number; brand?: string }
  ): Promise<FoodModel[]> {
    if (OFFLINE_MODE) {
      const collection = database.get<FoodModel>('products');
      const all = await collection.query().fetch();
      const q = query.trim().toLowerCase();
      return all.filter((p) => {
        const matchesName = q === '' || p.name.toLowerCase().includes(q);
        const matchesBrand =
          !filters?.brand || (p.brand ?? '').toLowerCase().includes(filters.brand.toLowerCase());
        const matchesMin = filters?.minCalories == null || p.calories >= filters.minCalories;
        const matchesMax = filters?.maxCalories == null || p.calories <= filters.maxCalories;
        return matchesName && matchesBrand && matchesMin && matchesMax;
      });
    }
    const { data } = await apiClient.get('/products/search', {
      params: { q: query, ...filters },
    });
    return data;
  },

  async findByBarcode(barcode: string): Promise<FoodModel | null> {
    if (OFFLINE_MODE) {
      const collection = database.get<FoodModel>('products');
      const all = await collection.query().fetch();
      return all.find((p) => p.barcode === barcode) ?? null;
    }
    const { data } = await apiClient.get(`/products/barcode/${barcode}`);
    return data ?? null;
  },
};
