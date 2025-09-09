import { Router } from "express";
import { StocktakeController } from "./stocktake.controller";

import {
    createStocktakeSchema,
    updateStocktakeSchema,
    createStocktakeItemSchema,
    multipleCreateStocktakeItemSchema,
    updateStocktakeItemSchema,
} from "./stocktake.schema";

import {
    validateRequest as ValidateRequest,
} from "../../middlewares/validate";

const router = Router();
const controller = new StocktakeController();

// --- STOCKTAKES ---
router.post("/", ValidateRequest.body(createStocktakeSchema), controller.createStocktake.bind(controller));
router.get("/", controller.getStocktakes.bind(controller));
router.get("/:id", controller.getStocktake.bind(controller));
router.put("/:id", ValidateRequest.body(updateStocktakeSchema), controller.updateStocktake.bind(controller));
router.delete("/:id", controller.deleteStocktake.bind(controller));

// --- ITEMS ---
router.post("/items", ValidateRequest.body(createStocktakeItemSchema), controller.createItem.bind(controller));
router.post("/items/bulk", ValidateRequest.body(multipleCreateStocktakeItemSchema), controller.multipleCreateItems.bind(controller));
router.get("/:stocktakeId/items", controller.getItems.bind(controller));
router.get("/items/:stocktakeId/stocktake", controller.findByStocktakeItems.bind(controller));
router.get("/items/:id", controller.getItem.bind(controller));
router.put("/items/:id", ValidateRequest.body(updateStocktakeItemSchema), controller.updateItem.bind(controller));
router.delete("/items/:id", controller.deleteItem.bind(controller));

export default router;
