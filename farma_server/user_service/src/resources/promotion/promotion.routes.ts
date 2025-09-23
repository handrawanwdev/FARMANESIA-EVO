import { Router } from 'express';
import { PromotionController } from './promotion.controller';

import {
    validateRequest,
} from '../../middlewares/validate';

import {
 createPromotionSchema, promotionIdParamSchema, updatePromotionSchema
} from './promotion.schema';

const router = Router();
const controller = new PromotionController();


// Define routes
router.post('/', validateRequest.body(createPromotionSchema), controller.create.bind(controller));
router.get('/', controller.getAll.bind(controller));
router.get('/:id', validateRequest.param(promotionIdParamSchema), controller.getById.bind(controller));
router.put('/:id', validateRequest.param(promotionIdParamSchema), validateRequest.body(updatePromotionSchema), controller.update.bind(controller));
router.delete('/:id', validateRequest.param(promotionIdParamSchema), controller.delete.bind(controller));

export default router;
