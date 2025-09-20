import { Router } from 'express';
import { EmployeeController } from './employee.controller';
import { validateRequest } from "../../middlewares/validate";
import { EmployeeSchema, EmployeeUpdateSchema, EmployeeIdSchema } from './employee.schema';

const router = Router();
const controller = new EmployeeController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/', controller.getAllEmployees.bind(controller));
router.get('/:id', validateRequest.param(EmployeeIdSchema), controller.getEmployeeById.bind(controller));
router.post('/', validateRequest.body(EmployeeSchema), controller.createEmployee.bind(controller));
router.put('/:id', validateRequest.param(EmployeeIdSchema), validateRequest.body(EmployeeUpdateSchema), controller.updateEmployee.bind(controller));
router.delete('/:id', validateRequest.param(EmployeeIdSchema), controller.deleteEmployee.bind(controller));

export default router;
