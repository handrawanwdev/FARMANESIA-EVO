// product.routes.ts
import { Router } from "express";
import { ProductController } from "./product.controller";
import { validateRequest } from "../../middlewares/validate";
import { createProductSchema, updateProductSchema } from "./product.schema";

const router = Router();
const controller = new ProductController();

router.post("/", validateRequest.body(createProductSchema), controller.create.bind(controller));
router.get("/", controller.findAll.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updateProductSchema), controller.update.bind(controller));
router.delete("/:id", controller.softDelete.bind(controller));

export default router;
