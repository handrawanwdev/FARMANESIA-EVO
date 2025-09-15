import { Router } from 'express';
import { ReportInventoryController } from './reportInventory.controller';

const router = Router();
const controller = new ReportInventoryController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/valuation-by-category', controller.getInventoryValuationByCategory.bind(controller));
router.get('/high-value-products', controller.getHighValueProducts.bind(controller));
router.get('/category-summary', controller.getCategorySummary.bind(controller));

export default router;
