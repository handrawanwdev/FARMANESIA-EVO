import { Router } from 'express';

import usersRouter from '../resources/users/users.routes';
import authRouter from '../resources/auth/auth.routes';
import roleRouter from '../resources/role/role.routes';
import permissionRouter from '../resources/permission/permission.routes';
import businessInfoRouter from '../resources/bussinessInfo/bussinessInfo.routes';
import employeeRouter from '../resources/employee/employee.routes';

const router = Router();

router.use('/users', usersRouter);
router.use('/auth', authRouter);
router.use('/role', roleRouter);
router.use('/permission', permissionRouter);
router.use('/business-info', businessInfoRouter);
router.use('/employee', employeeRouter);

// Add more routes here as needed

export default router;
