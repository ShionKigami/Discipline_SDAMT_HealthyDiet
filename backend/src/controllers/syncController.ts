import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { prisma } from '../config/database';

const toMillis = (d: Date | null | undefined): number => (d ? d.getTime() : 0);

export const syncController = {
  async pull(req: AuthRequest, res: Response) {
    const userId = req.userId!;
    const lastPulledAt = Number(req.query.lastPulledAt) || 0;
    const lastDate = new Date(lastPulledAt);

    const [profile, products, recipes, diaryEntries] = await Promise.all([
      prisma.profile.findUnique({ where: { userId } }),
      prisma.product.findMany({
        where: { OR: [{ userId }, { userId: null, isGlobal: true }], updatedAt: { gt: lastDate } },
      }),
      prisma.recipe.findMany({
        where: { OR: [{ userId }, { isPublished: true }], updatedAt: { gt: lastDate } },
      }),
      prisma.diaryEntry.findMany({
        where: { userId, updatedAt: { gt: lastDate } },
      }),
    ]);

    // WatermelonDB: created — только записи, которых у клиента ещё нет.
    // При первой синхронизации (lastPulledAt = 0) всё создаётся заново.
    // При последующих — записи текущего пользователя и глобальные справочники
    // приходят как updated, а чужие опубликованные рецепты — как created.
    const isInitial = lastPulledAt === 0;

    const split = <T extends { userId?: string | null; createdAt: Date }>(
      records: T[],
      map: (r: T) => any,
      belongsToUser: (r: T) => boolean,
      allowForeignCreated: boolean
    ) => {
      const created: any[] = [];
      const updated: any[] = [];
      for (const r of records) {
        const raw = map(r);
        const isCreated = isInitial
          ? true
          : allowForeignCreated && !belongsToUser(r) && r.createdAt.getTime() > lastPulledAt;
        (isCreated ? created : updated).push(raw);
      }
      return { created, updated, deleted: [] as string[] };
    };

    const profileChanged = !!profile && (isInitial || profile.updatedAt.getTime() > lastPulledAt);

    const changes = {
      profiles: {
        created: profileChanged && isInitial && profile ? [mapProfile(profile)] : [],
        updated: profileChanged && !isInitial && profile ? [mapProfile(profile)] : [],
        deleted: [],
      },
      products: split(products, mapProduct, (p) => p.userId === userId, false),
      recipes: split(recipes, mapRecipe, (r) => r.userId === userId, true),
      diary_entries: split(diaryEntries, mapDiaryEntry, () => true, false),
    };

    res.json({ changes, timestamp: Date.now() });
  },

  async push(req: AuthRequest, res: Response) {
    const userId = req.userId!;
    const { changes } = req.body ?? {};

    if (!changes || typeof changes !== 'object') {
      return res.status(400).json({ message: 'changes required' });
    }

    // Упрощение: применяем upsert по id. deleted — удаляем по id.
    await prisma.$transaction(async (tx) => {
      // profiles
      for (const rec of changes.profiles?.created ?? []) {
        await tx.profile.upsert({
          where: { userId },
          create: { ...mapProfileToPrisma(rec), userId },
          update: mapProfileToPrisma(rec),
        });
      }
      for (const rec of changes.profiles?.updated ?? []) {
        await tx.profile.upsert({
          where: { userId },
          create: { ...mapProfileToPrisma(rec), userId },
          update: mapProfileToPrisma(rec),
        });
      }

      // products
      for (const rec of [...(changes.products?.created ?? []), ...(changes.products?.updated ?? [])]) {
        const existing = await tx.product.findUnique({
          where: { id: rec.id },
          select: { userId: true },
        });
        if (existing && existing.userId !== userId) continue;

        await tx.product.upsert({
          where: { id: rec.id },
          create: { ...mapProductToPrisma(rec), userId },
          update: mapProductToPrisma(rec),
        });
      }
      for (const id of changes.products?.deleted ?? []) {
        await tx.product.deleteMany({ where: { id, userId } });
      }

      // recipes
      for (const rec of [...(changes.recipes?.created ?? []), ...(changes.recipes?.updated ?? [])]) {
        const existing = await tx.recipe.findUnique({
          where: { id: rec.id },
          select: { userId: true },
        });
        if (existing && existing.userId !== userId) continue;

        await tx.recipe.upsert({
          where: { id: rec.id },
          create: { ...mapRecipeToPrisma(rec), userId },
          update: mapRecipeToPrisma(rec),
        });
      }
      for (const id of changes.recipes?.deleted ?? []) {
        await tx.recipe.deleteMany({ where: { id, userId } });
      }

      // diary_entries
      for (const rec of [...(changes.diary_entries?.created ?? []), ...(changes.diary_entries?.updated ?? [])]) {
        await tx.diaryEntry.upsert({
          where: { id: rec.id },
          create: { ...mapDiaryToPrisma(rec), userId },
          update: mapDiaryToPrisma(rec),
        });
      }
      for (const id of changes.diary_entries?.deleted ?? []) {
        await tx.diaryEntry.deleteMany({ where: { id, userId } });
      }
    });

    res.json({ ok: true });
  },
};

// --- Мапперы: WatermelonDB → Prisma ---

const mapProfile = (p: any) => ({
  id: p.id,
  gender: p.gender,
  age: p.age,
  height: p.height,
  weight: p.weight,
  activity_level: p.activityLevel,
  goal: p.goal,
  target_calories: p.targetCalories,
  target_protein: p.targetProtein,
  target_fat: p.targetFat,
  target_carbs: p.targetCarbs,
  target_fiber: p.targetFiber,
  target_vitamins: p.targetVitamins,
  target_minerals: p.targetMinerals,
  exclusions: p.exclusions,
  updated_at: toMillis(p.updatedAt ? new Date(p.updatedAt) : null),
});

const mapProfileToPrisma = (p: any) => ({
  gender: p.gender,
  age: p.age,
  height: p.height,
  weight: p.weight,
  activityLevel: Number(p.activityLevel ?? p.activity_level),
  goal: p.goal,
  targetCalories: p.targetCalories ?? p.target_calories ?? null,
  targetProtein: p.targetProtein ?? p.target_protein ?? null,
  targetFat: p.targetFat ?? p.target_fat ?? null,
  targetCarbs: p.targetCarbs ?? p.target_carbs ?? null,
  targetFiber: p.targetFiber ?? p.target_fiber ?? null,
  targetVitamins: p.targetVitamins ?? p.target_vitamins ?? null,
  targetMinerals: p.targetMinerals ?? p.target_minerals ?? null,
  exclusions: p.exclusions ?? null,
});

const mapProduct = (p: any) => ({
  id: p.id,
  name: p.name,
  brand: p.brand,
  barcode: p.barcode,
  calories: p.calories,
  protein: p.protein,
  fat: p.fat,
  carbs: p.carbs,
  fiber: p.fiber,
  vitamins: p.vitamins,
  minerals: p.minerals,
  is_global: p.isGlobal,
  created_at: toMillis(p.createdAt ? new Date(p.createdAt) : null),
  updated_at: toMillis(p.updatedAt ? new Date(p.updatedAt) : null),
});

const mapProductToPrisma = (p: any) => ({
  id: p.id,
  name: p.name,
  brand: p.brand ?? null,
  barcode: p.barcode ?? null,
  calories: p.calories,
  protein: p.protein,
  fat: p.fat,
  carbs: p.carbs,
  fiber: p.fiber ?? null,
  vitamins: p.vitamins ?? null,
  minerals: p.minerals ?? null,
  isGlobal: Boolean(p.isGlobal ?? p.is_global),
});

const mapRecipe = (r: any) => ({
  id: r.id,
  name: r.name,
  ingredients: typeof r.ingredients === 'string' ? JSON.parse(r.ingredients) : r.ingredients,
  steps: r.steps,
  total_weight: r.totalWeight,
  calories: r.calories,
  protein: r.protein,
  fat: r.fat,
  carbs: r.carbs,
  is_published: r.isPublished,
  created_at: toMillis(r.createdAt ? new Date(r.createdAt) : null),
  updated_at: toMillis(r.updatedAt ? new Date(r.updatedAt) : null),
});

const mapRecipeToPrisma = (r: any) => ({
  id: r.id,
  name: r.name,
  ingredients: typeof r.ingredients === 'string' ? JSON.parse(r.ingredients) : r.ingredients,
  steps: r.steps ?? null,
  totalWeight: r.totalWeight ?? r.total_weight,
  calories: r.calories,
  protein: r.protein,
  fat: r.fat,
  carbs: r.carbs,
  isPublished: Boolean(r.isPublished ?? r.is_published),
});

const mapDiaryEntry = (e: any) => ({
  id: e.id,
  date: e.date,
  meal_type: e.mealType,
  weight: e.weight,
  calories: e.calories,
  protein: e.protein,
  fat: e.fat,
  carbs: e.carbs,
  product_id: e.productId,
  recipe_id: e.recipeId,
  created_at: toMillis(e.createdAt ? new Date(e.createdAt) : null),
  updated_at: toMillis(e.updatedAt ? new Date(e.updatedAt) : null),
});

const mapDiaryToPrisma = (e: any) => ({
  id: e.id,
  date: e.date,
  mealType: e.mealType ?? e.meal_type ?? null,
  weight: e.weight,
  calories: e.calories,
  protein: e.protein,
  fat: e.fat,
  carbs: e.carbs,
  productId: e.productId ?? e.product_id ?? null,
  recipeId: e.recipeId ?? e.recipe_id ?? null,
});
