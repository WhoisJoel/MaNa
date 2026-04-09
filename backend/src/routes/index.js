import { Router }       from 'express';
import productRoutes    from './productRoutes.js';
import viewLogRoutes    from './viewLogRoutes.js';

const router = Router();

router.use('/products',  productRoutes);
router.use('/view-logs', viewLogRoutes);

export default router;