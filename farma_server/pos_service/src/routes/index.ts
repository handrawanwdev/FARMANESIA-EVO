import { Router } from 'express';

// import suppliersRouter from '../resources/suppliers/suppliers.routes';
import salesRouter from '../resources/sales/sales.routes';
import shiftChangeRouter from '../resources/shiftChange/shiftChange.routes';
import customersRouter from '../resources/customers/customers.routes';
import salesReportRouter from '../resources/salesReport/salesReport.routes';
import voucherRouter from '../resources/voucher/voucher.routes';
import promotionRouter from '../resources/promotion/promotion.routes';

const router = Router();
router.use('/sales', salesRouter);
router.use('/shift-change', shiftChangeRouter);
router.use('/customers', customersRouter);
router.use('/sales-report', salesReportRouter);
router.use('/voucher', voucherRouter);
router.use('/promotion', promotionRouter);

// Add more routes here as needed

export default router;
