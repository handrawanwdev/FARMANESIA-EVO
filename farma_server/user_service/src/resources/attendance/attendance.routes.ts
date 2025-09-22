import { Router } from 'express';
import { AttendanceController } from './attendance.controller';
import {
    validateRequest,
} from '../../middlewares/validate';
import {
    createAttendanceSchema,
    updateAttendanceSchema,
    getAttendanceIdSchema,
} from "./attendance.schema"

const router = Router();
const controller = new AttendanceController();

// Define routes
router.get('/', controller.getAll.bind(controller));
router.post('/', validateRequest.body(createAttendanceSchema), controller.create.bind(controller));
router.post('/absent', validateRequest.body(createAttendanceSchema), controller.createAbsent.bind(controller));
router.put('/:id', validateRequest.param(getAttendanceIdSchema), validateRequest.body(updateAttendanceSchema), controller.update.bind(controller));
router.get('/:id', validateRequest.param(getAttendanceIdSchema), controller.getById.bind(controller));
// router.delete('/:id', validateRequest.param(getAttendanceIdSchema), controller.delete.bind(controller));

export default router;
