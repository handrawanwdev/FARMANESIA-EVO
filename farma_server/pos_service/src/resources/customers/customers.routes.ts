import { Router } from 'express';
import { CustomersController } from './customers.controller';

const router = Router();
const controller = new CustomersController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));

export default router;
