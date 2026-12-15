import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { prisma } from './config/database';
import { authRoutes } from './routes/authRoutes';
import { syncRoutes } from './routes/syncRoutes';
import { productRoutes } from './routes/productRoutes';
import { recipeRoutes } from './routes/recipeRoutes';

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => res.json({ ok: true, env: env.NODE_ENV }));

app.use('/api/auth', authRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/products', productRoutes);
app.use('/api/recipes', recipeRoutes);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[error]', err);
  res.status(500).json({ message: err.message ?? 'Internal error' });
});

const server = app.listen(env.PORT, () => {
  console.log(`[backend] listening on http://localhost:${env.PORT}`);
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});
