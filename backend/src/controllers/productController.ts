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

  async create(req: AuthRequest, res: Response) {
    const body = req.body ?? {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) return res.status(400).json({ message: 'Название продукта обязательно' });

    const input: Record<string, unknown> = {
      calories: body.calories,
      protein: body.protein,
      fat: body.fat,
      carbs: body.carbs,
      fiber: body.fiber,
    };
    const parsed: Record<string, number | undefined> = {};
    for (const [key, value] of Object.entries(input)) {
      if (value === undefined || value === null || value === '') {
        parsed[key] = undefined;
        continue;
      }
      const n = Number(value);
      if (!Number.isFinite(n) || n < 0) {
        return res.status(400).json({ message: 'Некорректное числовое значение поля ' + key });
      }
      parsed[key] = n;
    }
    for (const required of ['calories', 'protein', 'fat', 'carbs']) {
      if (parsed[required] === undefined) {
        return res.status(400).json({ message: 'Поле ' + required + ' обязательно' });
      }
    }

    const brand = typeof body.brand === 'string' && body.brand.trim() ? body.brand.trim() : null;
    const barcode = typeof body.barcode === 'string' && body.barcode.trim() ? body.barcode.trim() : null;
    if (barcode) {
      const duplicate = await prisma.product.findFirst({ where: { barcode } });
      if (duplicate) return res.status(409).json({ message: 'Продукт с таким штрихкодом уже существует' });
    }

    const created = await prisma.product.create({
      data: {
        name,
        brand,
        barcode,
        calories: parsed.calories as number,
        protein: parsed.protein as number,
        fat: parsed.fat as number,
        carbs: parsed.carbs as number,
        fiber: parsed.fiber ?? null,
        vitamins: body.vitamins ?? undefined,
        minerals: body.minerals ?? undefined,
        isGlobal: false,
        userId: req.userId ?? null,
      },
    });
    res.json(created);
  },
};
