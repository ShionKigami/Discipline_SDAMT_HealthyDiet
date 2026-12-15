import { Router } from 'express';
import { syncController } from '../controllers/syncController';
import { authMiddleware } from '../middleware/authMiddleware';

export const syncRoutes = Router();

syncRoutes.get('/pull', authMiddleware, syncController.pull);
syncRoutes.post('/push', authMiddleware, syncController.push);
