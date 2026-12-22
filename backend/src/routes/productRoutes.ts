import { Router } from 'express';
import { productController } from '../controllers/productController';
import { authMiddleware } from '../middleware/authMiddleware';

export const productRoutes = Router();

productRoutes.use(authMiddleware);
productRoutes.get('/search', productController.search);
productRoutes.get('/check', productController.checkDuplicate);
productRoutes.get('/barcode/:barcode', productController.findByBarcode);
productRoutes.post('/', productController.create);
