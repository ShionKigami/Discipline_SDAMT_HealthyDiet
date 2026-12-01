import { create } from 'zustand';
import { FoodModel } from '../database/models/FoodModel';
import { RecipeModel } from '../database/models/RecipeModel';
import { productApi } from '../services/api/productApi';
import { recipeApi } from '../services/api/recipeApi';

export type SearchTab = 'products' | 'recipes';

interface SearchState {
  query: string;
  tab: SearchTab;
  minCalories: number | null;
  maxCalories: number | null;
  productResults: FoodModel[];
  recipeResults: RecipeModel[];
  isLoading: boolean;

  setQuery: (q: string) => void;
  setTab: (tab: SearchTab) => void;
  setFilters: (min: number | null, max: number | null) => void;
  search: () => Promise<void>;
  clear: () => void;
}

export const useSearchVM = create<SearchState>((set, get) => ({
  query: '',
  tab: 'products',
  minCalories: null,
  maxCalories: null,
  productResults: [],
  recipeResults: [],
  isLoading: false,

  setQuery: (q) => set({ query: q }),
  setTab: (tab) => set({ tab }),
  setFilters: (min, max) => set({ minCalories: min, maxCalories: max }),

  search: async () => {
    const { query, tab, minCalories, maxCalories } = get();
    if (query.trim().length < 2) {
      set({ productResults: [], recipeResults: [] });
      return;
    }
    set({ isLoading: true });
    try {
      const filters = {
        minCalories: minCalories ?? undefined,
        maxCalories: maxCalories ?? undefined,
      };
      if (tab === 'products') {
        const results = await productApi.search(query, filters);
        set({ productResults: results });
      } else {
        const results = await recipeApi.searchPublicRecipes(query, filters);
        set({ recipeResults: results });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  clear: () =>
    set({
      query: '',
      productResults: [],
      recipeResults: [],
      minCalories: null,
      maxCalories: null,
    }),
}));
