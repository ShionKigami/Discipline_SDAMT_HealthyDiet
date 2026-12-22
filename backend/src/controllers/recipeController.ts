import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

const num = (value: unknown): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

const SORT_OPTIONS: Record<string, Record<string, 'asc' | 'desc'>> = {
  calories_asc: { calories: 'asc' },
  calories_desc: { calories: 'desc' },
  protein_desc: { protein: 'desc' },
  name_asc: { name: 'asc' },
};

export const recipeController = {
  async publish(req: AuthRequest, res: Response) {
    const created = await prisma.recipe.create({
      data: {
        name: req.body.name,
        ingredients: req.body.ingredients,
        steps: req.body.steps,
        totalWeight: req.body.totalWeight,
        calories: req.body.calories,
        protein: req.body.protein,
        fat: req.body.fat,
        carbs: req.body.carbs,
        isPublished: true,
        userId: req.userId,
      },
    });
    res.json({ id: created.id });
  },

  async searchPublic(req: Request, res: Response) {
    const q = String(req.query.q || '').trim().toLowerCase();

    const conditions: any[] = [];
    if (q) conditions.push({ name: { contains: q, mode: 'insensitive' } });

    const ranges: Array<[string, string, string]> = [
      ['calories', 'minCalories', 'maxCalories'],
      ['protein', 'minProtein', 'maxProtein'],
      ['fat', 'minFat', 'maxFat'],
      ['carbs', 'minCarbs', 'maxCarbs'],
    ];
    for (const [field, minKey, maxKey] of ranges) {
      const min = num(req.query[minKey]);
      const max = num(req.query[maxKey]);
      if (min !== undefined || max !== undefined) {
        const cond: Record<string, number> = {};
        if (min !== undefined) cond.gte = min;
        if (max !== undefined) cond.lte = max;
        conditions.push({ [field]: cond });
      }
    }

    const orderBy = SORT_OPTIONS[String(req.query.sort || '')];
    const recipes = await prisma.recipe.findMany({
      where: { isPublished: true, AND: conditions },
      ...(orderBy ? { orderBy } : {}),
      take: 50,
    });
    res.json(recipes);
  },

  async getPublicById(req: Request, res: Response) {
    const recipe = await prisma.recipe.findFirst({
      where: { id: req.params.id, isPublished: true },
    });
    if (!recipe) return res.status(404).json({ message: 'Не найден' });
    res.json(recipe);
  },
};
