import { Router } from 'express';

import suppliersRouter from '../resources/suppliers/suppliers.routes';
import purchaseOrdersRouter from '../resources/purchaseOrder/purchaseOrder.routes';

const router = Router();

router.use('/suppliers', suppliersRouter);
router.use('/purchase-orders', purchaseOrdersRouter);
// Add more routes here as needed

export default router;
