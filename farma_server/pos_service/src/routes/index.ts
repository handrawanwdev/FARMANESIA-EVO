import { Router } from 'express';

// import suppliersRouter from '../resources/suppliers/suppliers.routes';
import salesRouter from '../resources/sales/sales.routes';
import shiftChangeRouter from '../resources/shiftChange/shiftChange.routes';
import customersRouter from '../resources/customers/customers.routes';
import salesReportRouter from '../resources/salesReport/salesReport.routes';

const router = Router();
router.use('/sales', salesRouter);
router.use('/shift-change', shiftChangeRouter);
router.use('/customers', customersRouter);
router.use('/sales-report', salesReportRouter);

// Add more routes here as needed

export default router;
