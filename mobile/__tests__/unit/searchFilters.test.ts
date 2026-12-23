import {
  countActiveFilters,
  DEFAULT_SEARCH_FILTERS,
  hasActiveFilters,
  matchesRanges,
  sortResults,
  toApiFilters,
} from '../../src/utils/searchFilters';

const items = [
  { name: 'Яблоко', calories: 52, protein: 0.3, fat: 0.2, carbs: 14 },
  { name: 'Курица', calories: 165, protein: 31, fat: 3.6, carbs: 0 },
  { name: 'Творог', calories: 121, protein: 17, fat: 5, carbs: 3 },
];

describe('searchFilters', () => {
  it('пустые фильтры не активны', () => {
    expect(hasActiveFilters(DEFAULT_SEARCH_FILTERS)).toBe(false);
  });

  it('диапазон, бренд и сортировка активируют фильтр', () => {
    expect(hasActiveFilters({ ...DEFAULT_SEARCH_FILTERS, minProtein: 10 })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_SEARCH_FILTERS, brand: 'Активиа' })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_SEARCH_FILTERS, sort: 'protein_desc' })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_SEARCH_FILTERS, dietTypes: ['vegetarian'] })).toBe(true);
    expect(hasActiveFilters({ ...DEFAULT_SEARCH_FILTERS, allergies: ['milk'] })).toBe(true);
  });

  it('countActiveFilters считает активные группы фильтров и выбранные чипсы', () => {
    expect(countActiveFilters(DEFAULT_SEARCH_FILTERS)).toBe(0);
    expect(
      countActiveFilters({
        ...DEFAULT_SEARCH_FILTERS,
        minCalories: 100,
        maxCalories: 300,
        brand: 'Активиа',
        sort: 'protein_desc',
        dietTypes: ['vegetarian', 'vegan'],
        allergies: ['milk'],
      })
    ).toBe(6);
  });

  it('toApiFilters убирает пустые значения и default-сортировку', () => {
    expect(toApiFilters(DEFAULT_SEARCH_FILTERS)).toEqual({
      minCalories: undefined,
      maxCalories: undefined,
      minProtein: undefined,
      maxProtein: undefined,
      minFat: undefined,
      maxFat: undefined,
      minCarbs: undefined,
      maxCarbs: undefined,
      brand: undefined,
      sort: undefined,
    });

    const api = toApiFilters({
      ...DEFAULT_SEARCH_FILTERS,
      minProtein: 10,
      brand: '  Простоквашино ',
      sort: 'calories_asc',
    });
    expect(api.minProtein).toBe(10);
    expect(api.brand).toBe('Простоквашино');
    expect(api.sort).toBe('calories_asc');
  });

  it('matchesRanges фильтрует по БЖУ и калориям', () => {
    expect(matchesRanges(items[1], { minProtein: 20, maxFat: 5 })).toBe(true);
    expect(matchesRanges(items[0], { minProtein: 20 })).toBe(false);
    expect(matchesRanges(items[2], { minCalories: 100, maxCalories: 130, maxCarbs: 5 })).toBe(true);
    expect(matchesRanges(items[2], { maxCarbs: 2 })).toBe(false);
  });

  it('sortResults сортирует по калориям, белкам и названию', () => {
    expect(sortResults(items, 'calories_asc').map((i) => i.name)).toEqual([
      'Яблоко',
      'Творог',
      'Курица',
    ]);
    expect(sortResults(items, 'calories_desc')[0].name).toBe('Курица');
    expect(sortResults(items, 'protein_desc').map((i) => i.name)).toEqual([
      'Курица',
      'Творог',
      'Яблоко',
    ]);
    expect(sortResults(items, 'default')).toBe(items);
  });
});
