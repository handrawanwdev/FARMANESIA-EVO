import { Router } from "express";
import { BusinessInfoController } from "./bussinessInfo.controller";

import { validateRequest } from "../../middlewares/validate";
import { createBusinessInfoSchema, updateBusinessInfoSchema } from "./bussinessInfo.schema";
import {
    tenantMiddleware
} from "../../middlewares/tenant.middleware";

const businessInfoController = new BusinessInfoController();

const router = Router();

router.post("/", tenantMiddleware, validateRequest.body(createBusinessInfoSchema), businessInfoController.create.bind(businessInfoController));
// router.get("/", businessInfoController.findAll.bind(businessInfoController));
router.get("/", tenantMiddleware, businessInfoController.findById.bind(businessInfoController));
router.put("/", tenantMiddleware, validateRequest.body(updateBusinessInfoSchema), businessInfoController.update.bind(businessInfoController));
// router.delete("/:id", businessInfoController.delete.bind(businessInfoController));

export default router;
