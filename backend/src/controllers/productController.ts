import { Request, Response } from 'express';
import { prisma } from '../config/database';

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

export const productController = {
  async search(req: Request, res: Response) {
    const q = String(req.query.q || '').trim().toLowerCase();
    const brand = String(req.query.brand || '').trim();

    const conditions: any[] = [];
    if (q) conditions.push({ name: { contains: q, mode: 'insensitive' } });
    if (brand) conditions.push({ brand: { contains: brand, mode: 'insensitive' } });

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
    const products = await prisma.product.findMany({
      where: { AND: conditions },
      ...(orderBy ? { orderBy } : {}),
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
