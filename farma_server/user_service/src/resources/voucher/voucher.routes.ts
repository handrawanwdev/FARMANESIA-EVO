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

const router = Router();
const controller = new VoucherController();

// Define routes
// router.get('/', controller.someMethod.bind(controller));
router.post('/', validateRequest.body(createVoucherSchema), controller.create.bind(controller));
router.get('/', controller.getAll.bind(controller));
router.get('/:id', validateRequest.param(voucherIdParamSchema), controller.getById.bind(controller));
router.put('/:id', validateRequest.body(updateVoucherSchema), controller.update.bind(controller));
router.delete('/:id', validateRequest.param(voucherIdParamSchema), controller.delete.bind(controller));

export default router;
