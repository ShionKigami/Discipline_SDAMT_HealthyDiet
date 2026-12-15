import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';

export const syncController = {
  async pull(req: AuthRequest, res: Response) {
    const lastPulledAt = Number(req.query.lastPulledAt) || 0;
    // Заглушка: возвращает пустые изменения.
    // В реальной реализации — выборка из БД по updatedAt > lastPulledAt.
    res.json({
      changes: {
        profiles: { created: [], updated: [], deleted: [] },
        products: { created: [], updated: [], deleted: [] },
        recipes: { created: [], updated: [], deleted: [] },
        diary_entries: { created: [], updated: [], deleted: [] },
      },
      timestamp: Date.now(),
    });
  },

  async push(req: AuthRequest, res: Response) {
    // Заглушка: принять изменения и применить (upsert) в БД.
    res.json({ ok: true, received: req.body?.changes ?? {} });
  },
};
