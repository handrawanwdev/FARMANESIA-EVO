import { Router } from 'express';

// import suppliersRouter from '../resources/suppliers/suppliers.routes';
import productRouter from '../resources/product/product.routes';

const router = Router();

router.use('/products', productRouter);
// Add more routes here as needed

export default router;
