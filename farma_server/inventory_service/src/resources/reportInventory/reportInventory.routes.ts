import { Router } from 'express';
import { ReportInventoryController } from './reportInventory.controller';

const router = Router();
const controller = new ReportInventoryController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/valuation-by-category', controller.getInventoryValuationByCategory.bind(controller));

export default router;
