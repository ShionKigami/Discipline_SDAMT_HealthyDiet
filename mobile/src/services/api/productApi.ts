import { apiClient, OFFLINE_MODE } from './client';
import { database } from '../../database';
import { FoodModel } from '../../database/models/FoodModel';
import { SearchFilters } from '../../types';
import { matchesRanges, sortResults } from '../../utils/searchFilters';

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

  async search(query: string, filters?: SearchFilters): Promise<FoodModel[]> {
    if (OFFLINE_MODE) {
      const collection = database.get<FoodModel>('products');
      const all = await collection.query().fetch();
      const q = query.trim().toLowerCase();
      const filtered = all.filter((p) => {
        const matchesName = q === '' || p.name.toLowerCase().includes(q);
        const matchesBrand =
          !filters?.brand || (p.brand ?? '').toLowerCase().includes(filters.brand.toLowerCase());
        return matchesName && matchesBrand && matchesRanges(p, filters);
      });
      return sortResults(filtered, filters?.sort);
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
