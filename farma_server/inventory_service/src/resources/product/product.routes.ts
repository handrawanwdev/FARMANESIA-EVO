// product.routes.ts
import { Router } from "express";
import { ProductController } from "./product.controller";
import { validateRequest } from "../../middlewares/validate";
import { createProductSchema, updateProductSchema } from "./product.schema";

const router = Router();
const controller = new ProductController();

router.post("/", validateRequest.body(createProductSchema), controller.create);
router.get("/", controller.findAll);
router.get("/:id", controller.findById);
router.put("/:id", validateRequest.body(updateProductSchema), controller.update);
router.delete("/:id", controller.softDelete);

export default router;
