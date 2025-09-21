import { Router } from 'express';
import { ScheduleSwapController } from './scheduleSwap.controller';

import { validateRequest } from '../../middlewares/validate';
import { scheduleSwapSchema, scheduleSwapIdParamSchema, scheduleSwapUpdateSchema } from './scheduleSwap.schema';

const router = Router();
const controller = new ScheduleSwapController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/', controller.getAll.bind(controller));
router.post('/', validateRequest.body(scheduleSwapSchema), controller.create.bind(controller));
router.get('/:id', validateRequest.param(scheduleSwapIdParamSchema), controller.getById.bind(controller));
router.put('/:id', validateRequest.param(scheduleSwapIdParamSchema), validateRequest.body(scheduleSwapUpdateSchema), controller.update.bind(controller));
// router.delete('/:id', validateRequest.param(scheduleSwapIdParamSchema), controller.delete.bind(controller));
router.put('/:id/approve', validateRequest.param(scheduleSwapIdParamSchema), controller.approve.bind(controller));
router.delete('/:id/reject', validateRequest.param(scheduleSwapIdParamSchema), controller.reject.bind(controller));

export default router;
