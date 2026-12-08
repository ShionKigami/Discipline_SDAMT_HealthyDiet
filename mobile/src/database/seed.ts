import { database } from './index';
import { FoodModel } from './models/FoodModel';
import { RecipeModel } from './models/RecipeModel';
import { SEED_PRODUCTS } from './seeds/products';
import { SEED_RECIPES } from './seeds/recipes';

const seedProducts = async (): Promise<void> => {
  const collection = database.get<FoodModel>('products');
  const existing = await collection.query().fetch();
  const existingNames = new Set(existing.map((p) => p.name));

  const toAdd = SEED_PRODUCTS.filter((p) => !existingNames.has(p.name));
  console.log(
    `[seed] products: ${toAdd.length} new, ${SEED_PRODUCTS.length - toAdd.length} already exist`
  );

  if (toAdd.length === 0) return;

  await database.write(async () => {
    for (const p of toAdd) {
      await collection.create((rec: any) => {
        rec.name = p.name;
        rec.calories = p.calories;
        rec.protein = p.protein;
        rec.fat = p.fat;
        rec.carbs = p.carbs;
        rec.fiber = p.fiber ?? 0;
        rec.brand = p.brand ?? undefined;
        rec.isGlobal = true;
        rec.createdAt = Date.now();
      });
    }
  });
  console.log(`[seed] added ${toAdd.length} products`);
};

const seedRecipes = async (): Promise<void> => {
  const collection = database.get<RecipeModel>('recipes');
  const existing = await collection.query().fetch();
  const existingNames = new Set(existing.map((r) => r.name));

  const toAdd = SEED_RECIPES.filter((r) => !existingNames.has(r.name));
  console.log(
    `[seed] recipes: ${toAdd.length} new, ${SEED_RECIPES.length - toAdd.length} already exist`
  );

  if (toAdd.length === 0) return;

  await database.write(async () => {
    for (const r of toAdd) {
      await collection.create((rec: any) => {
        rec.name = r.name;
        rec.ingredientsRaw = JSON.stringify(r.ingredients);
        rec.steps = r.steps;
        rec.totalWeight = r.totalWeight;
        rec.calories = r.calories;
        rec.protein = r.protein;
        rec.fat = r.fat;
        rec.carbs = r.carbs;
        rec.isPublished = true;
        rec.authorId = 'system';
        rec.createdAt = Date.now();
      });
    }
  });
  console.log(`[seed] added ${toAdd.length} recipes`);
};

export const seedDatabase = async (): Promise<void> => {
  try {
    await seedProducts();
    await seedRecipes();
  } catch (e) {
    console.warn('[seed] failed:', e);
  }
};
