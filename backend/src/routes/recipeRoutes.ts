import { Router } from 'express';
import { recipeController } from '../controllers/recipeController';
import { authMiddleware } from '../middleware/authMiddleware';

export const recipeRoutes = Router();

recipeRoutes.post('/publish', authMiddleware, recipeController.publish);
recipeRoutes.get('/public/search', recipeController.searchPublic);
recipeRoutes.get('/public/:id', recipeController.getPublicById);
