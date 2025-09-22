import { Router } from "express";
import { validateRequest } from "../../middlewares/validate";
import { createReturnSchema, updateReturnSchema, createReturnItemSchema, searchReturnSchema } from "./purchaseReturns.schema";
import { PurchaseReturnsController } from "./purchaseReturns.controller";

const router = Router();

const controller = new PurchaseReturnsController();

router.post("/", validateRequest.body(createReturnSchema), controller.create.bind(controller));
router.get("/", validateRequest.query(searchReturnSchema), controller.findAll.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updateReturnSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

// Items
router.post("/items", validateRequest.body(createReturnItemSchema), controller.addItem.bind(controller));
router.post("/items/bulk", controller.multipleAddItems.bind(controller));
router.get("/with-items/all", controller.getReturnWithItems.bind(controller));
router.get("/:returnId/items", controller.findItems.bind(controller));

export default router;
