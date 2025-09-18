import { Router } from 'express';
import { UsersController } from './users.controller';

import { authMiddleware } from '../../middlewares/auth.middleware';
import { validateRequest } from "../../middlewares/validate";
import { searchByUsernameSchema } from './users.schema';

const router = Router();
const controller = new UsersController();

// Middleware to check authentication


// Define routes
router.get('/', controller.getAllUsers.bind(controller));
router.get('/by-search', validateRequest.query(searchByUsernameSchema), controller.getSearchUsers.bind(controller));

export default router;
