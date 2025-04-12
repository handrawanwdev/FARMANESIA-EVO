import { Router } from 'express';
import { productController } from '../controllers/productController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get(
  '/expired', 
  authenticate('PHARMACIST'), // Only pharmacists can access
  productController.checkExpiredMedications
);

export default router;
