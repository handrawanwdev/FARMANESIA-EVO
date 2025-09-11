import { Router } from 'express';

// import suppliersRouter from '../resources/suppliers/suppliers.routes';
import salesRouter from '../resources/sales/sales.routes';
import shiftChangeRouter from '../resources/shiftChange/shiftChange.routes';

const router = Router();
router.use('/sales', salesRouter);
router.use('/shift-change', shiftChangeRouter);

// Add more routes here as needed

export default router;
