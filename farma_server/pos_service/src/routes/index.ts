import { Router } from 'express';

// import suppliersRouter from '../resources/suppliers/suppliers.routes';
import salesRouter from '../resources/sales/sales.routes';

const router = Router();
router.use('/sales', salesRouter);

// Add more routes here as needed

export default router;
