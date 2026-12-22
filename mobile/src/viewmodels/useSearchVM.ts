import { create } from 'zustand';
import { FoodModel } from '../database/models/FoodModel';
import { RecipeModel } from '../database/models/RecipeModel';
import { productApi } from '../services/api/productApi';
import { recipeApi } from '../services/api/recipeApi';
import {
  DEFAULT_SEARCH_FILTERS,
  SearchFilterState,
  hasActiveFilters,
  searchRestrictions,
  toApiFilters,
} from '../utils/searchFilters';
import {
  productMatchesRestrictions,
  recipeMatchesRestrictions,
} from '../constants/dietaryRestrictions';

export type SearchTab = 'products' | 'recipes';
export { hasActiveFilters };

interface SearchState {
  query: string;
  tab: SearchTab;
  filters: SearchFilterState;
  productResults: FoodModel[];
  recipeResults: RecipeModel[];
  isLoading: boolean;

  setQuery: (q: string) => void;
  setTab: (tab: SearchTab) => void;
  setFilters: (filters: SearchFilterState) => void;
  search: () => Promise<void>;
  clear: () => void;
}

export const useSearchVM = create<SearchState>((set, get) => ({
  query: '',
  tab: 'products',
  filters: { ...DEFAULT_SEARCH_FILTERS },
  productResults: [],
  recipeResults: [],
  isLoading: false,

  setQuery: (q) => set({ query: q }),
  setTab: (tab) => set({ tab }),
  setFilters: (filters) => set({ filters }),

  search: async () => {
    const { query, tab, filters } = get();
    if (query.trim().length < 2) {
      set({ productResults: [], recipeResults: [] });
      return;
    }
    set({ isLoading: true });
    try {
      const apiFilters = toApiFilters(filters);
      const restrictions = searchRestrictions(filters);
      if (tab === 'products') {
        const results = await productApi.search(query, apiFilters);
        set({
          productResults: results.filter((p) => productMatchesRestrictions(p, restrictions)),
        });
      } else {
        const results = await recipeApi.searchPublicRecipes(query, apiFilters);
        set({
          recipeResults: results.filter((r) => recipeMatchesRestrictions(r, restrictions)),
        });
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
      filters: { ...DEFAULT_SEARCH_FILTERS },
    }),
}));
