import { Router } from "express";
import { DrugRegulationController } from "./drugRegulation.controller";
import { validateRequest } from "../../middlewares/validate";
import { createDrugRegulationSchema, updateDrugRegulationSchema } from "./drugRegulation.schema";

const router = Router();
const controller = new DrugRegulationController();

router.post("/", validateRequest.body(createDrugRegulationSchema), controller.create.bind(controller));
router.get("/", controller.findAll.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updateDrugRegulationSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
