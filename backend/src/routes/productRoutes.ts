import { Router } from 'express';
import { productController } from '../controllers/productController';

export const productRoutes = Router();

productRoutes.get('/search', productController.search);
productRoutes.get('/check', productController.checkDuplicate);
productRoutes.get('/barcode/:barcode', productController.findByBarcode);
productRoutes.post('/', productController.create);
