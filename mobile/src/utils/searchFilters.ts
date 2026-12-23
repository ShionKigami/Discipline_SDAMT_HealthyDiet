import { SearchFilters, SearchSort } from '../types';
import { DietaryRestrictions } from '../constants/dietaryRestrictions';

export interface SearchFilterState {
  minCalories: number | null;
  maxCalories: number | null;
  minProtein: number | null;
  maxProtein: number | null;
  minFat: number | null;
  maxFat: number | null;
  minCarbs: number | null;
  maxCarbs: number | null;
  brand: string;
  sort: SearchSort;
  dietTypes: string[];
  allergies: string[];
}

export const DEFAULT_SEARCH_FILTERS: SearchFilterState = {
  minCalories: null,
  maxCalories: null,
  minProtein: null,
  maxProtein: null,
  minFat: null,
  maxFat: null,
  minCarbs: null,
  maxCarbs: null,
  brand: '',
  sort: 'default',
  dietTypes: [],
  allergies: [],
};

export const searchRestrictions = (f: SearchFilterState): DietaryRestrictions => ({
  dietTypes: f.dietTypes,
  allergies: f.allergies,
  custom: [],
});

export const SORT_OPTIONS: Array<{ key: SearchSort; label: string }> = [
  { key: 'default', label: 'По умолчанию' },
  { key: 'calories_asc', label: 'Калории ↑' },
  { key: 'calories_desc', label: 'Калории ↓' },
  { key: 'protein_desc', label: 'Белки ↓' },
  { key: 'name_asc', label: 'Название А–Я' },
];

export const hasActiveFilters = (f: SearchFilterState): boolean =>
  f.minCalories !== null ||
  f.maxCalories !== null ||
  f.minProtein !== null ||
  f.maxProtein !== null ||
  f.minFat !== null ||
  f.maxFat !== null ||
  f.minCarbs !== null ||
  f.maxCarbs !== null ||
  f.brand.trim() !== '' ||
  f.sort !== 'default' ||
  f.dietTypes.length > 0 ||
  f.allergies.length > 0;

export const countActiveFilters = (f: SearchFilterState): number => {
  let count = 0;
  if (f.minCalories !== null || f.maxCalories !== null) count += 1;
  if (f.minProtein !== null || f.maxProtein !== null) count += 1;
  if (f.minFat !== null || f.maxFat !== null) count += 1;
  if (f.minCarbs !== null || f.maxCarbs !== null) count += 1;
  if (f.brand.trim() !== '') count += 1;
  if (f.sort !== 'default') count += 1;
  count += f.dietTypes.length + f.allergies.length;
  return count;
};

export const toApiFilters = (f: SearchFilterState): SearchFilters => ({
  minCalories: f.minCalories ?? undefined,
  maxCalories: f.maxCalories ?? undefined,
  minProtein: f.minProtein ?? undefined,
  maxProtein: f.maxProtein ?? undefined,
  minFat: f.minFat ?? undefined,
  maxFat: f.maxFat ?? undefined,
  minCarbs: f.minCarbs ?? undefined,
  maxCarbs: f.maxCarbs ?? undefined,
  brand: f.brand.trim() || undefined,
  sort: f.sort === 'default' ? undefined : f.sort,
});

export const matchesRanges = (
  item: { calories: number; protein: number; fat: number; carbs: number },
  filters?: SearchFilters
): boolean => {
  if (!filters) return true;
  const inRange = (value: number, min?: number, max?: number) =>
    (min == null || value >= min) && (max == null || value <= max);
  return (
    inRange(item.calories, filters.minCalories, filters.maxCalories) &&
    inRange(item.protein, filters.minProtein, filters.maxProtein) &&
    inRange(item.fat, filters.minFat, filters.maxFat) &&
    inRange(item.carbs, filters.minCarbs, filters.maxCarbs)
  );
};

export const sortResults = <
  T extends { name: string; calories: number; protein: number }
>(
  items: T[],
  sort?: SearchSort
): T[] => {
  if (!sort || sort === 'default') return items;
  const copy = [...items];
  switch (sort) {
    case 'calories_asc':
      return copy.sort((a, b) => a.calories - b.calories || a.name.localeCompare(b.name));
    case 'calories_desc':
      return copy.sort((a, b) => b.calories - a.calories || a.name.localeCompare(b.name));
    case 'protein_desc':
      return copy.sort((a, b) => b.protein - a.protein || a.name.localeCompare(b.name));
    case 'name_asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    default:
      return items;
  }
};
