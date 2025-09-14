import { Router } from 'express';

import suppliersRouter from '../resources/suppliers/suppliers.routes';
import purchaseOrdersRouter from '../resources/purchaseOrder/purchaseOrder.routes';
import purchaseReportRouter from '../resources/purchaseReport/purchaseReport.routes';

const router = Router();

router.use('/suppliers', suppliersRouter);
router.use('/purchase-orders', purchaseOrdersRouter);
router.use('/purchase-reports', purchaseReportRouter);
// Add more routes here as needed

export default router;
