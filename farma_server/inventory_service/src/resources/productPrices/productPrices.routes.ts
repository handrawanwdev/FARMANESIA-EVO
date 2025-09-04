import { Router } from "express";
import { ProductPriceController } from "./productPrices.controller";
import { validateRequest } from "../../middlewares/validate";
import { createProductPriceSchema, updateProductPriceSchema } from "./productPrices.schema";

const router = Router();
const controller = new ProductPriceController();

router.post("/", validateRequest.body(createProductPriceSchema), controller.create.bind(controller));
router.get("/", controller.findAll.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updateProductPriceSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
