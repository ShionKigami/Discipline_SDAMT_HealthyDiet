import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { authRoutes } from './routes/authRoutes';
import { syncRoutes } from './routes/syncRoutes';
import { productRoutes } from './routes/productRoutes';
import { recipeRoutes } from './routes/recipeRoutes';

export const createApp = () => {
  const app = express();
  const allowedOrigins = env.CORS_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : true }));
  app.use(express.json({ limit: '5mb' }));

  app.get('/', (_req, res) =>
    res.json({ ok: true, service: 'smart-nutrition-api', health: '/health' })
  );
  app.get('/health', (_req, res) => res.json({ ok: true, env: process.env.NODE_ENV || 'development' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/sync', syncRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/recipes', recipeRoutes);

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[error]', err);
    res.status(500).json({ message: err.message ?? 'Internal error' });
  });

  return app;
};
