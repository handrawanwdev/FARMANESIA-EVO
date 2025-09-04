// productPackaging.routes.ts
import { Router } from "express";
import { ProductPackagingController } from "./productPackaging.controller";
import { validateRequest } from "../../middlewares/validate";
import { createProductPackagingSchema, updateProductPackagingSchema } from "./productPackaging.schema";


const router = Router();
const controller = new ProductPackagingController();

router.get("/", controller.findAll.bind(controller));
router.post("/", validateRequest.body(createProductPackagingSchema), controller.create.bind(controller));
router.put("/:id", validateRequest.body(updateProductPackagingSchema), controller.update.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
