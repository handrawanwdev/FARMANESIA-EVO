// product.routes.ts
import { Router, Request, Response, NextFunction } from "express";
import { ProductController } from "./product.controller";
import { validateRequest } from "../../middlewares/validate";
import { createProductSchema, updateProductSchema } from "./product.schema";
import {
  tenantMiddleware
} from "../../middlewares/tenant.middleware";

import { uploadImage } from "../../utils/multer";

import { parseJSONFields } from "../../middlewares/parse.middleware";

const router = Router();
const controller = new ProductController();

router.post(
  "/",
  tenantMiddleware,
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
router.get("/", tenantMiddleware, controller.findAll.bind(controller));
router.get("/low-stock", tenantMiddleware, controller.getLowStockProducts.bind(controller));
router.get("/defecta", tenantMiddleware, controller.getDefectaProducts.bind(controller));
router.get("/:id", tenantMiddleware, controller.findById.bind(controller));
router.put(
  "/:id",
  tenantMiddleware,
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
router.delete("/:id", tenantMiddleware, controller.softDelete.bind(controller));

export default router;
