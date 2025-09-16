// product.routes.ts
import { Router, Request, Response, NextFunction } from "express";
import { ProductController } from "./product.controller";
import { validateRequest } from "../../middlewares/validate";
import { createProductSchema, updateProductSchema } from "./product.schema";

import { uploadImage } from "../../utils/multer";

import { parseJSONFields } from "../../middlewares/parse.middleware";

const router = Router();
const controller = new ProductController();

router.post(
  "/",
  uploadImage.single("image_url"),
  parseJSONFields([
    "packaging_primary",
    "packaging_secondary",
    "packaging_tertiary",
    "drug_regulations",
    "product_prices",
  ]),
  validateRequest.body(createProductSchema),
  controller.create.bind(controller)
);
router.get("/", controller.findAll.bind(controller));
router.get("/low-stock", controller.getLowStockProducts.bind(controller));
router.get("/defecta", controller.getDefectaProducts.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put(
  "/:id",
  uploadImage.single("image_url"),
  parseJSONFields([
    "packaging_primary",
    "packaging_secondary",
    "packaging_tertiary",
    "drug_regulations",
    "product_prices",
  ]),
  validateRequest.body(updateProductSchema),
  controller.update.bind(controller)
);
router.delete("/:id", controller.softDelete.bind(controller));

export default router;
