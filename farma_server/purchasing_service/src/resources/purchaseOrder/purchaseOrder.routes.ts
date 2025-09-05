import { Router } from "express";
import { PurchaseOrderController } from "./purchaseOrder.controller";
import { validateRequest } from "../../middlewares/validate";
import {
  createPurchaseOrderSchema,
  updatePurchaseOrderSchema,
} from "./purchaseOrder.schema";

const router = Router();
const controller = new PurchaseOrderController();

router.post("/", validateRequest.body(createPurchaseOrderSchema), controller.create.bind(controller));
router.get("/", controller.findAll.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updatePurchaseOrderSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
