import { Router } from "express";
import { validateRequest } from "../../middlewares/validate";
import { createReceiptSchema, updateReceiptSchema, createReceiptItemSchema, searchReceiptSchema } from "./purchaseReceipts.schema";
import { PurchaseReceiptController } from "./purchaseReceipts.controller";

const router = Router();

const controller = new PurchaseReceiptController();

router.post("/", validateRequest.body(createReceiptSchema), controller.create.bind(controller));
router.get("/", validateRequest.query(searchReceiptSchema), controller.findAll.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updateReceiptSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

// Items
router.post("/items", validateRequest.body(createReceiptItemSchema), controller.addItem.bind(controller));
router.post("/items/bulk", controller.multipleAddItems.bind(controller));
router.get("/with-items/all", controller.getReceiptsWithItems.bind(controller));
router.get("/:receiptId/items", controller.findItems.bind(controller));

export default router;
