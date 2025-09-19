import { Router } from "express";
import { BusinessInfoController } from "./bussinessInfo.controller";

import { validateRequest } from "../../middlewares/validate";
import { createBusinessInfoSchema, updateBusinessInfoSchema } from "./bussinessInfo.schema";

const businessInfoController = new BusinessInfoController();

const router = Router();

router.post("/", validateRequest.body(createBusinessInfoSchema), businessInfoController.create.bind(businessInfoController));
router.get("/", businessInfoController.findAll.bind(businessInfoController));
router.get("/:id", businessInfoController.findById.bind(businessInfoController));
router.put("/:id", validateRequest.body(updateBusinessInfoSchema), businessInfoController.update.bind(businessInfoController));
router.delete("/:id", businessInfoController.delete.bind(businessInfoController));

export default router;
