import { Router } from 'express';
import {
  getProductViews,
  getProductViewCount,
  getProductDailyStats,
  getMostViewedProducts,
  purgeOldLogs,
} from '../controllers/viewLogController.js';
import { validate } from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  productIdParamSchema,
  getProductViewsQuerySchema,
  mostViewedQuerySchema,
  dailyStatsQuerySchema,
  purgeQuerySchema,
} from '../schemas/viewLog.schema.js';

const router = Router();

router.get(
  '/most-viewed',
  authenticate,
  authorize('admin', 'manager'),
  validate(mostViewedQuerySchema, 'query'),
  getMostViewedProducts
);

router.get(
  '/products/:id',
  authenticate,
  authorize('admin', 'manager'),
  validate(productIdParamSchema, 'params'),
  validate(getProductViewsQuerySchema, 'query'),
  getProductViews
);

router.get(
  '/products/:id/count',
  authenticate,
  authorize('admin', 'manager'),
  validate(productIdParamSchema, 'params'),
  getProductViewCount
);

router.get(
  '/products/:id/daily-stats',
  authenticate,
  authorize('admin', 'manager'),
  validate(productIdParamSchema, 'params'),
  validate(dailyStatsQuerySchema, 'query'),
  getProductDailyStats
);

router.delete(
  '/purge',
  authenticate,
  authorize('admin'),
  validate(purgeQuerySchema, 'query'),
  purgeOldLogs
);

export default router;