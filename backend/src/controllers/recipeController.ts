import { Request, Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/authMiddleware';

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
    const q = String(req.query.q || '').toLowerCase();
    const minCal = req.query.minCalories ? Number(req.query.minCalories) : undefined;
    const maxCal = req.query.maxCalories ? Number(req.query.maxCalories) : undefined;

    const recipes = await prisma.recipe.findMany({
      where: {
        isPublished: true,
        AND: [
          q ? { name: { contains: q, mode: 'insensitive' } } : {},
          minCal !== undefined ? { calories: { gte: minCal } } : {},
          maxCal !== undefined ? { calories: { lte: maxCal } } : {},
        ],
      },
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
