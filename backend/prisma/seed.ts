import { PrismaClient } from '@prisma/client';
import { SEED_PRODUCTS } from './seeds/products';
import { SEED_RECIPES } from './seeds/recipes';

const prisma = new PrismaClient();

async function main() {
  const existingProducts = await prisma.product.count();
  if (existingProducts === 0) {
    await prisma.product.createMany({
      data: SEED_PRODUCTS.map((p) => ({
        name: p.name,
        calories: p.calories,
        protein: p.protein,
        fat: p.fat,
        carbs: p.carbs,
        fiber: p.fiber ?? null,
        isGlobal: true,
      })),
    });
    console.log(`Seeded ${SEED_PRODUCTS.length} products`);
  } else {
    console.log(`Products already exist: ${existingProducts}`);
  }

  const existingRecipes = await prisma.recipe.count();
  if (existingRecipes === 0) {
    await prisma.recipe.createMany({
      data: SEED_RECIPES.map((r) => ({
        name: r.name,
        ingredients: r.ingredients as any,
        steps: r.steps,
        totalWeight: r.totalWeight,
        calories: r.calories,
        protein: r.protein,
        fat: r.fat,
        carbs: r.carbs,
        isPublished: true,
      })),
    });
    console.log(`Seeded ${SEED_RECIPES.length} recipes`);
  } else {
    console.log(`Recipes already exist: ${existingRecipes}`);
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
