import { Router } from "express";
import { ProductCategoryController } from "./productCategory.controller";
import { validateRequest } from "../../middlewares/validate";
import {
  createProductCategorySchema,
  updateProductCategorySchema,
} from "./productCategory.schema";

const router = Router();
const controller = new ProductCategoryController();

router.post("/", validateRequest.body(createProductCategorySchema), controller.create.bind(controller));
router.get("/", controller.findAll.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updateProductCategorySchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
