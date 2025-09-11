import { Router } from 'express';
import { StockAdjustmentsController } from './stockAdjustments.controller';

const router = Router();
const controller = new StockAdjustmentsController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/',controller.findAll.bind(controller));
router.post('/', controller.createStockAdjustment.bind(controller));
router.post('/bulk', controller.multiCreateStockAdjustments.bind(controller));
router.get('/:adjustmentNumber/items', controller.getItemsAdjustment.bind(controller));
router.put('/:adjustmentId/approve',controller.approveAdjustment.bind(controller));

export default router;
