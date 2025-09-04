import { Router } from 'express';

import suppliersRouter from '../resources/suppliers/suppliers.routes';

const router = Router();

router.use('/suppliers', suppliersRouter);
// Add more routes here as needed

export default router;
