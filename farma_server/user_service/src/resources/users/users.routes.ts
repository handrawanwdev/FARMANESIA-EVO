import { Router } from 'express';
import { UsersController } from './users.controller';

import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();
const controller = new UsersController();

// Middleware to check authentication


// Define routes
router.get('/', authMiddleware.authJwt, controller.getAllUsers.bind(controller));

export default router;
