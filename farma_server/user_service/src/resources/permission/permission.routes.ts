import { Router } from 'express';
import { PermissionController } from './permission.controller';
import { validateRequest } from "../../middlewares/validate";
import { createPermissionSchema, updatePermissionSchema, idPermissionSchema } from './permission.schema';

const router = Router();
const controller = new PermissionController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.get('/', controller.getAllPermissions.bind(controller));
router.get('/grouped', controller.getPermissionsGrouped.bind(controller));
router.get('/:id', validateRequest.param(idPermissionSchema), controller.getPermissionById.bind(controller));
router.post('/', validateRequest.body(createPermissionSchema), controller.createPermission.bind(controller));
router.put('/:id', validateRequest.param(idPermissionSchema), validateRequest.body(updatePermissionSchema), controller.updatePermission.bind(controller));
router.delete('/:id', validateRequest.param(idPermissionSchema), controller.deletePermission.bind(controller));

export default router;
