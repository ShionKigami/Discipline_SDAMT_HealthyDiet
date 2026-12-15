import { Request, Response } from 'express';
import { prisma } from '../config/database';

export const productController = {
  async search(req: Request, res: Response) {
    const q = String(req.query.q || '').toLowerCase();
    const minCal = req.query.minCalories ? Number(req.query.minCalories) : undefined;
    const maxCal = req.query.maxCalories ? Number(req.query.maxCalories) : undefined;

    const products = await prisma.product.findMany({
      where: {
        AND: [
          q ? { name: { contains: q, mode: 'insensitive' } } : {},
          minCal !== undefined ? { calories: { gte: minCal } } : {},
          maxCal !== undefined ? { calories: { lte: maxCal } } : {},
        ],
      },
      take: 50,
    });
    res.json(products);
  },

  async checkDuplicate(req: Request, res: Response) {
    const name = String(req.query.name || '').trim();
    if (!name) return res.json({ exists: false, candidates: [] });

    const candidates = await prisma.product.findMany({
      where: { name: { equals: name, mode: 'insensitive' } },
      take: 5,
    });
    res.json({
      exists: candidates.length > 0,
      candidates: candidates.map((c) => ({ id: c.id, name: c.name, brand: c.brand })),
    });
  },

  async findByBarcode(req: Request, res: Response) {
    const product = await prisma.product.findFirst({
      where: { barcode: req.params.barcode },
    });
    if (!product) return res.status(404).json({ message: 'Не найден' });
    res.json(product);
  },

  async create(req: Request, res: Response) {
    const created = await prisma.product.create({ data: req.body });
    res.json(created);
  },
};
