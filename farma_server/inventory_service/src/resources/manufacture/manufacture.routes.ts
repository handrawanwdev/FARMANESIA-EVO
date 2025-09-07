import { Router } from "express";
import { ManufactureController } from "./manufacture.controller";
import { 
createManufactureSchema, updateManufactureSchema
} from "./manufacture.schema";
import { validateRequest } from "../../middlewares/validate";

const controller = new ManufactureController();

const router = Router();

router.get("/", controller.getAll.bind(controller));
router.get("/:id", controller.getById.bind(controller));
router.post("/", validateRequest.body(createManufactureSchema), controller.create.bind(controller));
router.put("/:id", validateRequest.body(updateManufactureSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
