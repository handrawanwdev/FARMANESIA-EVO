import { Router } from 'express';
import { ShiftChangeController } from './shiftChange.controller';

const router = Router();
const controller = new ShiftChangeController();

import {
    shiftChangeSchema, shiftChangeUpdateSchema,
} from "./shiftChange.schema";

import {
     validateRequest
} from "../../middlewares/validate";

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.post('/', validateRequest.body(shiftChangeSchema), controller.createShiftChange.bind(controller));
router.get('/active', controller.getActiveShift.bind(controller));
router.get('/:id', controller.getShiftChangeById.bind(controller));
router.get('/', controller.listShiftChanges.bind(controller));
router.put('/:id', validateRequest.body(shiftChangeUpdateSchema), controller.updateShiftChange.bind(controller));
// router.delete('/:id', controller.deleteShiftChange.bind(controller));

export default router;
