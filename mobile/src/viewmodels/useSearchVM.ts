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
import { getErrorMessage } from '../utils/errors';

export type SearchTab = 'products' | 'recipes';
export { hasActiveFilters };

let searchSeq = 0;

interface SearchState {
  query: string;
  tab: SearchTab;
  filters: SearchFilterState;
  productResults: FoodModel[];
  recipeResults: RecipeModel[];
  isLoading: boolean;
  error: string | null;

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
  error: null,

  setQuery: (q) => set({ query: q }),
  setTab: (tab) => set({ tab }),
  setFilters: (filters) => set({ filters }),

  search: async () => {
    const { query, tab, filters } = get();
    if (query.trim().length < 2) {
      searchSeq += 1;
      set({ productResults: [], recipeResults: [], error: null, isLoading: false });
      return;
    }
    const seq = ++searchSeq;
    set({ isLoading: true, error: null });
    try {
      const apiFilters = toApiFilters(filters);
      const restrictions = searchRestrictions(filters);
      if (tab === 'products') {
        const results = await productApi.search(query, apiFilters);
        if (seq !== searchSeq) return;
        set({
          productResults: results.filter((p) => productMatchesRestrictions(p, restrictions)),
        });
      } else {
        const results = await recipeApi.searchPublicRecipes(query, apiFilters);
        if (seq !== searchSeq) return;
        set({
          recipeResults: results.filter((r) => recipeMatchesRestrictions(r, restrictions)),
        });
      }
    } catch (e) {
      if (seq !== searchSeq) return;
      set({
        productResults: [],
        recipeResults: [],
        error: getErrorMessage(e, 'Не удалось выполнить поиск'),
      });
    } finally {
      if (seq === searchSeq) set({ isLoading: false });
    }
  },

  clear: () => {
    searchSeq += 1;
    set({
      query: '',
      productResults: [],
      recipeResults: [],
      error: null,
      isLoading: false,
      filters: { ...DEFAULT_SEARCH_FILTERS },
    });
  },
}));
