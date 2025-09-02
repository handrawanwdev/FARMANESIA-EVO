import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validateRequest } from '../../middlewares/validate';
import { loginSchema } from './auth.schema';

const router = Router();
const controller = new AuthController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.post('/login',validateRequest.body(loginSchema), controller.login.bind(controller));

export default router;
