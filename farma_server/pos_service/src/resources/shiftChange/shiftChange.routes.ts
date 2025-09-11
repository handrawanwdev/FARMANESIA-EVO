import { Router } from 'express';
import { ShiftChangeController } from './shiftChange.controller';

const router = Router();
const controller = new ShiftChangeController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.post('/', controller.createShiftChange.bind(controller));
router.get('/:id', controller.getShiftChangeById.bind(controller));
// router.put('/:id', controller.updateShiftChange.bind(controller));
// router.delete('/:id', controller.deleteShiftChange.bind(controller));

export default router;
