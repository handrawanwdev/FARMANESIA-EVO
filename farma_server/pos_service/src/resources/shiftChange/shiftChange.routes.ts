import { Router } from 'express';
import { ShiftChangeController } from './shiftChange.controller';

const router = Router();
const controller = new ShiftChangeController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));

export default router;
