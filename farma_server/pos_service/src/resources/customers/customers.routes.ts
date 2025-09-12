import { Router } from 'express';
import { CustomersController } from './customers.controller';

const router = Router();
const controller = new CustomersController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/', controller.getAllCustomers.bind(controller));
router.get('/:id', controller.getCustomerById.bind(controller));
router.post('/', controller.createCustomer.bind(controller));
router.put('/:id', controller.updateCustomer.bind(controller));
router.delete('/:id', controller.deleteCustomer.bind(controller));

export default router;
