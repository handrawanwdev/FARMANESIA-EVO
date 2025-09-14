import { Router } from 'express';
import { PurchaseReportController } from './purchaseReport.controller';

const router = Router();
const controller = new PurchaseReportController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/purchase-shipping-report', controller.purchaseShippingReport.bind(controller));

export default router;
