import { Router } from 'express';

// import suppliersRouter from '../resources/suppliers/suppliers.routes';
import salesRouter from '../resources/sales/sales.routes';
import shiftChangeRouter from '../resources/shiftChange/shiftChange.routes';
import customersRouter from '../resources/customers/customers.routes';

const router = Router();
router.use('/sales', salesRouter);
router.use('/shift-change', shiftChangeRouter);
router.use('/customers', customersRouter);

// Add more routes here as needed

export default router;
