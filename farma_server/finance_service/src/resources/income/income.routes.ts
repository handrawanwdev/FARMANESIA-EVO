import { Router } from "express";
import { IncomeController } from "./income.controller";

import {
    validateRequest
} from "../../middlewares/validate";

import { createIncomeSchema, updateIncomeSchema } from "./income.schema";

const router = Router();


// Setup dependencies
const controller = new IncomeController();

// Routes
router.post("/", validateRequest.body(createIncomeSchema), controller.create.bind(controller));
router.get("/", controller.getAll.bind(controller));
router.get("/:id", validateRequest.uuidParam("id"), controller.getById.bind(controller));
router.put("/:id", validateRequest.uuidParam("id"), validateRequest.body(updateIncomeSchema), controller.update.bind(controller));
router.delete("/:id", validateRequest.uuidParam("id"), controller.delete.bind(controller));

export default router;