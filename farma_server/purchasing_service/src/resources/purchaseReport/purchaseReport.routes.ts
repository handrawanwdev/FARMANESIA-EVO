import { Router } from 'express';
import { PurchaseReportController } from './purchaseReport.controller';

const router = Router();
const controller = new PurchaseReportController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/purchase-shipping-report', controller.purchaseShippingReport.bind(controller));
router.get('/purchase-period-report', controller.purchasePeriodReport.bind(controller));
router.get('/low-stock-summary', controller.getLowStockSummary.bind(controller));

export default router;
