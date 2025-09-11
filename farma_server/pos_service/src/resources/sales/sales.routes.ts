import { Router } from 'express';
import { SalesController } from './sales.controller';

const router = Router();
const controller = new SalesController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/', controller.getSalesInventory.bind(controller));
router.post('/', controller.createSale.bind(controller));

export default router;
