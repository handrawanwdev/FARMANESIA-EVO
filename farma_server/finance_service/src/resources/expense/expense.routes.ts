import { Router } from "express";
import { ExpenseController } from "./expense.controller";

// import { authMiddleware } from "../../middlewares/auth.middleware";

import { validateRequest } from "../../middlewares/validate";

import { createExpenseSchema, updateExpenseSchema } from "./expense.schema";

const router = Router();
const controller = new ExpenseController();

// Define routes
router.post("/", validateRequest.body(createExpenseSchema), controller.create.bind(controller));
router.get("/", controller.findAll.bind(controller));
router.get("/:id", validateRequest.uuidParam("id"), controller.findById.bind(controller));
router.put("/:id", validateRequest.uuidParam("id"), validateRequest.body(updateExpenseSchema), controller.update.bind(controller));
router.delete("/:id", validateRequest.uuidParam("id"), controller.delete.bind(controller));

export default router;
