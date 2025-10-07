import { Router } from "express";
import { IncomeController } from "./income.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";

import {
    validateRequest
} from "../../middlewares/validate";

import { createIncomeSchema, updateIncomeSchema } from "./income.schema";

import {
    income_upload
} from "../../utils/multer";

const router = Router();


// Setup dependencies
const controller = new IncomeController();

// Routes
router.post("/", authMiddleware.authJwt, income_upload.single("file"), validateRequest.body(createIncomeSchema), controller.create.bind(controller));
router.get("/", authMiddleware.authJwt, controller.getAll.bind(controller));
router.get("/:id", authMiddleware.authJwt, validateRequest.uuidParam("id"), controller.getById.bind(controller));
router.put("/:id", authMiddleware.authJwt, income_upload.single("file"), validateRequest.uuidParam("id"), validateRequest.body(updateIncomeSchema), controller.update.bind(controller));
// router.delete("/:id", authMiddleware.authJwt, validateRequest.uuidParam("id"), controller.delete.bind(controller));

export default router;