import { Router } from 'express';
import { PurchaseReturnsController } from './purchaseReturns.controller';

const router = Router();
const controller = new PurchaseReturnsController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));

export default router;
