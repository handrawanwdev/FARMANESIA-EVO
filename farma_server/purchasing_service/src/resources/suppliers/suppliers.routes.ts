// supplier.routes.ts
import { Router } from "express";
import { SupplierController } from "./suppliers.controller";
import { validateRequest } from "../../middlewares/validate";
import { createSupplierSchema, updateSupplierSchema } from "./suppliers.schema";

const router = Router();
const controller = new SupplierController();

router.post("/", validateRequest.body(createSupplierSchema), controller.create.bind(controller));
router.get("/", controller.findAll.bind(controller));
router.get("/:id/products", controller.getProductsBySupplier.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updateSupplierSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
