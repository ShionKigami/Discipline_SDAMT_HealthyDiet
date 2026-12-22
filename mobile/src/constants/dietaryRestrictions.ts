import { ICalcExtraConditions } from '../types';

export interface RestrictionOption {
  key: string;
  label: string;
  keywords: string[];
}

export interface DietaryRestrictions {
  dietTypes: string[];
  allergies: string[];
  custom: string[];
}

export const EMPTY_RESTRICTIONS: DietaryRestrictions = {
  dietTypes: [],
  allergies: [],
  custom: [],
};

const MEAT_AND_FISH_KEYWORDS = [
  'мясо',
  'мясн',
  'курица',
  'курин',
  'куриное',
  'индейка',
  'индюш',
  'говядин',
  'свинин',
  'баранин',
  'рыба',
  'рыбн',
  'лосось',
  'треска',
  'морепродукт',
  'креветк',
  'тунец',
  'колбас',
  'сосиск',
  'бекон',
  'ветчин',
  'фарш',
  'котлет',
  'печен',
  'сало',
];

const DAIRY_KEYWORDS = [
  'молоко',
  'молочн',
  'сыр',
  'творог',
  'йогурт',
  'кефир',
  'сметан',
  'сливк',
  'масло сливочн',
  'морожен',
  'сыворотк',
];

const GLUTEN_KEYWORDS = [
  'глютен',
  'пшениц',
  'мука',
  'хлеб',
  'батон',
  'макарон',
  'паста',
  'спагетти',
  'булгур',
  'кускус',
  'ячмен',
  'рожь',
  'ржан',
  'овсян',
  'мюсли',
  'печенье',
  'вафл',
  'сухар',
  'соевый соус',
];

const SUGAR_KEYWORDS = [
  'сахар',
  'мёд',
  'мед',
  'сироп',
  'варень',
  'джем',
  'сгущён',
  'сгущен',
  'шоколад',
  'конфет',
  'печенье',
  'морожен',
  'торт',
];

export const DIET_OPTIONS: RestrictionOption[] = [
  {
    key: 'vegetarian',
    label: 'Вегетарианство',
    keywords: MEAT_AND_FISH_KEYWORDS,
  },
  {
    key: 'vegan',
    label: 'Веганство',
    keywords: [
      ...MEAT_AND_FISH_KEYWORDS,
      ...DAIRY_KEYWORDS,
      'яйц',
      'яичн',
      'омлет',
      'мёд',
      'мед',
    ],
  },
  { key: 'gluten_free', label: 'Без глютена', keywords: GLUTEN_KEYWORDS },
  { key: 'lactose_free', label: 'Без лактозы', keywords: DAIRY_KEYWORDS },
  { key: 'sugar_free', label: 'Без сахара', keywords: SUGAR_KEYWORDS },
];

export const ALLERGY_OPTIONS: RestrictionOption[] = [
  { key: 'gluten', label: 'Глютен / пшеница', keywords: GLUTEN_KEYWORDS },
  { key: 'milk', label: 'Молоко / лактоза', keywords: DAIRY_KEYWORDS },
  {
    key: 'eggs',
    label: 'Яйца',
    keywords: ['яйц', 'яичн', 'омлет', 'майонез', 'безе', 'меланж'],
  },
  {
    key: 'nuts',
    label: 'Орехи',
    keywords: ['орех', 'ореш', 'миндал', 'кешью', 'фундук', 'грецк', 'кедров', 'фисташ'],
  },
  { key: 'peanuts', label: 'Арахис', keywords: ['арахис'] },
  {
    key: 'fish',
    label: 'Рыба',
    keywords: [
      'рыба',
      'рыбн',
      'лосось',
      'треска',
      'тунец',
      'сельд',
      'скумбр',
      'горбуш',
      'минтай',
      'хек',
      'карп',
      'щука',
      'икра',
    ],
  },
  {
    key: 'seafood',
    label: 'Морепродукты',
    keywords: ['креветк', 'краб', 'мидии', 'устриц', 'кальмар', 'осьминог', 'морепродукт'],
  },
  { key: 'soy', label: 'Соя', keywords: ['соя', 'соев', 'тофу', 'эдамаме'] },
  { key: 'honey', label: 'Мёд', keywords: ['мёд', 'мед'] },
  {
    key: 'citrus',
    label: 'Цитрусовые',
    keywords: ['апельсин', 'лимон', 'мандарин', 'грейпфрут', 'лайм', 'цитрус'],
  },
];

export const toggleKey = (list: string[], key: string): string[] =>
  list.includes(key) ? list.filter((k) => k !== key) : [...list, key];

export const parseRestrictions = (raw?: string | null): DietaryRestrictions => {
  if (!raw) return { ...EMPTY_RESTRICTIONS };
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return {
        dietTypes: [],
        allergies: [],
        custom: parsed.filter((v): v is string => typeof v === 'string' && v.trim() !== ''),
      };
    }
    if (parsed && typeof parsed === 'object') {
      const asStrings = (value: unknown): string[] =>
        Array.isArray(value)
          ? value.filter((v): v is string => typeof v === 'string' && v.trim() !== '')
          : [];
      return {
        dietTypes: asStrings(parsed.dietTypes),
        allergies: asStrings(parsed.allergies),
        custom: asStrings(parsed.custom),
      };
    }
  } catch {
    // fall through
  }
  return { ...EMPTY_RESTRICTIONS };
};

export const serializeRestrictions = (restrictions: DietaryRestrictions): string =>
  JSON.stringify({
    dietTypes: restrictions.dietTypes,
    allergies: restrictions.allergies,
    custom: restrictions.custom,
  });

export const restrictionsFromExtra = (
  extra: ICalcExtraConditions | null | undefined
): DietaryRestrictions => ({
  dietTypes: extra?.dietTypes ?? [],
  allergies: extra?.allergies ?? [],
  custom: extra?.customExclusions ?? [],
});

export const hasRestrictions = (r: DietaryRestrictions): boolean =>
  r.dietTypes.length > 0 || r.allergies.length > 0 || r.custom.length > 0;

export const restrictionKeywords = (restrictions: DietaryRestrictions): string[] => {
  const result = new Set<string>();
  const addOptions = (options: RestrictionOption[], keys: string[]) => {
    for (const key of keys) {
      const option = options.find((o) => o.key === key);
      option?.keywords.forEach((k) => result.add(k.toLowerCase()));
    }
  };
  addOptions(DIET_OPTIONS, restrictions.dietTypes);
  addOptions(ALLERGY_OPTIONS, restrictions.allergies);
  restrictions.custom.forEach((c) => {
    const trimmed = c.trim().toLowerCase();
    if (trimmed) result.add(trimmed);
  });
  return [...result];
};

const recipeText = (recipe: {
  name: string;
  ingredients?: Array<{ name?: string } | string> | string | null;
}): string => {
  let ingredientsText = '';
  const ingredients = recipe.ingredients;
  if (typeof ingredients === 'string') {
    ingredientsText = ingredients;
  } else if (Array.isArray(ingredients)) {
    ingredientsText = ingredients
      .map((i) => (typeof i === 'string' ? i : i?.name ?? ''))
      .join(' ');
  }
  return `${recipe.name} ${ingredientsText}`.toLowerCase();
};

export const recipeMatchesRestrictions = (
  recipe: {
    name: string;
    ingredients?: Array<{ name?: string } | string> | string | null;
  },
  restrictions: DietaryRestrictions
): boolean => {
  const keywords = restrictionKeywords(restrictions);
  if (keywords.length === 0) return true;
  const text = recipeText(recipe);
  return !keywords.some((k) => text.includes(k));
};

export const productMatchesRestrictions = (
  product: { name: string; brand?: string | null },
  restrictions: DietaryRestrictions
): boolean => {
  const keywords = restrictionKeywords(restrictions);
  if (keywords.length === 0) return true;
  const text = `${product.name} ${product.brand ?? ''}`.toLowerCase();
  return !keywords.some((k) => text.includes(k));
};
