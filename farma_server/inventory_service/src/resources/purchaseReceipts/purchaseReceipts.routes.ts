import { Router } from "express";
import { validateRequest } from "../../middlewares/validate";
import { createReceiptSchema, updateReceiptSchema, createReceiptItemSchema } from "./purchaseReceipts.schema";

const router = Router();

const controller = new PurchaseReceiptController();

router.post("/", validateRequest.body(createReceiptSchema), controller.create);
router.get("/", controller.findAll);
router.get("/:id", controller.findById);
router.put("/:id", validateRequest.body(updateReceiptSchema), controller.update);
router.delete("/:id", controller.delete);

// Items
router.post("/items", validateRequest.body(createReceiptItemSchema), controller.addItem);
router.get("/:receiptId/items", controller.findItems);

export default router;
