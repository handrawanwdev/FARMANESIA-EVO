import { Router } from 'express';
import { PromotionController } from './promotion.controller';

import {
    validateRequest,
} from '../../middlewares/validate';

import {
 createPromotionSchema, promotionIdParamSchema, updatePromotionSchema
} from './promotion.schema';
import {
 tenantMiddleware
} from '../../middlewares/tenant.middleware';

const router = Router();
const controller = new PromotionController();


// Define routes
router.post('/', tenantMiddleware, validateRequest.body(createPromotionSchema), controller.create.bind(controller));
router.get('/', tenantMiddleware, controller.getAll.bind(controller));
router.get('/:id', tenantMiddleware, validateRequest.param(promotionIdParamSchema), controller.getById.bind(controller));
router.put('/:id', tenantMiddleware, validateRequest.param(promotionIdParamSchema), validateRequest.body(updatePromotionSchema), controller.update.bind(controller));
router.delete('/:id', tenantMiddleware, validateRequest.param(promotionIdParamSchema), controller.delete.bind(controller));

export default router;
