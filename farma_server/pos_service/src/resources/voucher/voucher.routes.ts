import { Router } from 'express';
import {
    VoucherController
} from './voucher.controller';

import {
    validateRequest
} from '../../middlewares/validate';
import {
    createVoucherSchema,
    updateVoucherSchema,
    voucherIdParamSchema
} from './voucher.schema';
import {
 tenantMiddleware
} from '../../middlewares/tenant.middleware';

const router = Router();
const controller = new VoucherController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.post('/', tenantMiddleware, validateRequest.body(createVoucherSchema), controller.create.bind(controller));
router.get('/', tenantMiddleware, controller.getAll.bind(controller));
router.get('/:id', tenantMiddleware, validateRequest.param(voucherIdParamSchema), controller.getById.bind(controller));
router.put('/:id', tenantMiddleware, validateRequest.body(updateVoucherSchema), controller.update.bind(controller));
router.delete('/:id', tenantMiddleware, validateRequest.param(voucherIdParamSchema), controller.delete.bind(controller));

export default router;
