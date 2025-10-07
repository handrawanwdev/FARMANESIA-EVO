import { Router } from "express";
import { ExpenseController } from "./expense.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import { validateRequest } from "../../middlewares/validate";

import { createExpenseSchema, updateExpenseSchema } from "./expense.schema";

import {
    expense_upload
} from "../../utils/multer";

const router = Router();
const controller = new ExpenseController();

// Define routes
router.post("/", authMiddleware.authJwt, expense_upload.single("file"), validateRequest.body(createExpenseSchema), controller.create.bind(controller));
router.get("/", authMiddleware.authJwt, controller.findAll.bind(controller));
router.get("/:id", authMiddleware.authJwt, validateRequest.uuidParam("id"), controller.findById.bind(controller));
router.put("/:id", authMiddleware.authJwt, expense_upload.single("file"), validateRequest.uuidParam("id"), validateRequest.body(updateExpenseSchema), controller.update.bind(controller));
// router.delete("/:id", authMiddleware.authJwt, validateRequest.uuidParam("id"), controller.delete.bind(controller));

export default router;
