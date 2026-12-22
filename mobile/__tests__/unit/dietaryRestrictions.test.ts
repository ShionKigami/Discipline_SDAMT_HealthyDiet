import {
  EMPTY_RESTRICTIONS,
  ALLERGY_OPTIONS,
  DIET_OPTIONS,
  hasRestrictions,
  parseRestrictions,
  productMatchesRestrictions,
  recipeMatchesRestrictions,
  restrictionKeywords,
  restrictionsFromExtra,
  serializeRestrictions,
  toggleKey,
} from '../../src/constants/dietaryRestrictions';

const recipes = {
  oatmeal: {
    name: 'Овсянка с бананом',
    ingredients: [
      { name: 'Овсянка' },
      { name: 'Молоко 2.5%' },
      { name: 'Банан' },
    ],
  },
  chicken: {
    name: 'Куриная грудка на гриле',
    ingredients: [{ name: 'Куриная грудка' }, { name: 'Специи' }],
  },
  pasta: {
    name: 'Паста с индейкой',
    ingredients: [{ name: 'Макароны' }, { name: 'Индейка' }],
  },
  kiwi: {
    name: 'Смузи',
    ingredients: JSON.stringify([{ name: 'Киви' }, { name: 'Банан' }]),
  },
};

describe('dietaryRestrictions', () => {
  it('toggleKey добавляет и убирает ключ', () => {
    expect(toggleKey([], 'milk')).toEqual(['milk']);
    expect(toggleKey(['milk', 'nuts'], 'milk')).toEqual(['nuts']);
  });

  it('parseRestrictions понимает новый формат и старый массив', () => {
    expect(parseRestrictions(null)).toEqual(EMPTY_RESTRICTIONS);
    expect(parseRestrictions(JSON.stringify(['киви', 'кунжут']))).toEqual({
      dietTypes: [],
      allergies: [],
      custom: ['киви', 'кунжут'],
    });
    const saved = {
      dietTypes: ['vegetarian', 'gluten_free'],
      allergies: ['milk'],
      custom: ['киви'],
    };
    expect(parseRestrictions(serializeRestrictions(saved))).toEqual(saved);
    expect(parseRestrictions('не json')).toEqual(EMPTY_RESTRICTIONS);
  });

  it('restrictionsFromExtra и hasRestrictions', () => {
    expect(hasRestrictions(EMPTY_RESTRICTIONS)).toBe(false);
    const r = restrictionsFromExtra({
      dietTypes: ['vegetarian'],
      allergies: ['milk'],
      customExclusions: ['киви'],
    });
    expect(hasRestrictions(r)).toBe(true);
    expect(r).toEqual({
      dietTypes: ['vegetarian'],
      allergies: ['milk'],
      custom: ['киви'],
    });
  });

  it('restrictionKeywords собирает ключевые слова по выбранным опциям и «Другое»', () => {
    const keywords = restrictionKeywords({
      dietTypes: ['lactose_free'],
      allergies: ['eggs'],
      custom: ['Киви', '  '],
    });
    expect(keywords).toContain('молоко');
    expect(keywords).toContain('яйц');
    expect(keywords).toContain('киви');
    expect(ALLERGY_OPTIONS.length).toBeGreaterThan(5);
    expect(DIET_OPTIONS.length).toBeGreaterThan(3);
  });

  it('вегетарианство исключает мясо и рыбу, но оставляет овсянку', () => {
    const vegetarian = {
      ...EMPTY_RESTRICTIONS,
      dietTypes: ['vegetarian'],
    };
    expect(recipeMatchesRestrictions(recipes.oatmeal, vegetarian)).toBe(true);
    expect(recipeMatchesRestrictions(recipes.chicken, vegetarian)).toBe(false);
    expect(recipeMatchesRestrictions(recipes.pasta, vegetarian)).toBe(false);
  });

  it('без глютена исключает макароны и овсянку', () => {
    const glutenFree = {
      ...EMPTY_RESTRICTIONS,
      dietTypes: ['gluten_free'],
    };
    expect(recipeMatchesRestrictions(recipes.pasta, glutenFree)).toBe(false);
    expect(recipeMatchesRestrictions(recipes.oatmeal, glutenFree)).toBe(false);
    expect(recipeMatchesRestrictions(recipes.chicken, glutenFree)).toBe(true);
  });

  it('аллергия на молоко и яйца учитывается по составу', () => {
    const milkAllergy = { ...EMPTY_RESTRICTIONS, allergies: ['milk'] };
    expect(recipeMatchesRestrictions(recipes.oatmeal, milkAllergy)).toBe(false);
    expect(recipeMatchesRestrictions(recipes.chicken, milkAllergy)).toBe(true);

    const eggAllergy = { ...EMPTY_RESTRICTIONS, allergies: ['eggs'] };
    const omelette = {
      name: 'Омлет с сыром',
      ingredients: [{ name: 'Яйцо куриное' }, { name: 'Сыр твёрдый' }],
    };
    expect(recipeMatchesRestrictions(omelette, eggAllergy)).toBe(false);
  });

  it('«Другое» работает как ключевое слово, в том числе для JSON-состава', () => {
    const custom = { ...EMPTY_RESTRICTIONS, custom: ['киви'] };
    expect(recipeMatchesRestrictions(recipes.kiwi, custom)).toBe(false);
    expect(recipeMatchesRestrictions(recipes.chicken, custom)).toBe(true);
  });

  it('productMatchesRestrictions проверяет название и бренд', () => {
    const honeyAllergy = { ...EMPTY_RESTRICTIONS, allergies: ['honey'] };
    expect(productMatchesRestrictions({ name: 'Мёд цветочный' }, honeyAllergy)).toBe(false);
    expect(productMatchesRestrictions({ name: 'Печенье', brand: 'Медовый край' }, honeyAllergy)).toBe(false);
    expect(productMatchesRestrictions({ name: 'Гречка' }, honeyAllergy)).toBe(true);
    expect(productMatchesRestrictions({ name: 'Гречка' }, EMPTY_RESTRICTIONS)).toBe(true);
  });
});
