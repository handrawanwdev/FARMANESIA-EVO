import { Router } from 'express';
import { PurchaseReceiptsController } from './purchaseReceipts.controller';

const router = Router();
const controller = new PurchaseReceiptsController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));

export default router;
