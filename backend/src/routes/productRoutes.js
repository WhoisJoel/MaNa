import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} from '../controllers/productController.js';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import {
  createProductSchema,
  updateProductSchema,
  getProductsQuerySchema,
  productIdSchema,
} from '../schemas/product.schema.js';

const router = Router();

router.get('/categories', getCategories);

router.get(
  '/',
  validate(getProductsQuerySchema, 'query'),
  getProducts
);

router.get(
  '/:id',
  validate(productIdSchema, 'params'),
  getProductById
);


router.post(
  '/',
  writeLimiter,
  authenticate,
  authorize('admin'),
  validate(createProductSchema),
  createProduct
);

router.put(
  '/:id',
  writeLimiter,
  authenticate,
  authorize('admin', 'manager'),        
  validate(productIdSchema, 'params'),
  validate(updateProductSchema),
  updateProduct
);

router.delete(
  '/:id',
  writeLimiter,
  authenticate,
  authorize('admin'),
  validate(productIdSchema, 'params'),
  deleteProduct
);

export default router;