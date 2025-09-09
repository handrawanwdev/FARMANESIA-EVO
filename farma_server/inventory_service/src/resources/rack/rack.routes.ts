import { Router } from "express";
import { RackController } from "./rack.controller";
import {
 createRackSchema,
 updateRackSchema
} from "./rack.schema";
import { validateRequest } from "../../middlewares/validate";

const controller = new RackController();

const router = Router();

router.get("/", controller.getAll.bind(controller));
router.get("/:id", controller.getById.bind(controller));
router.get("/products/:rackId",controller.getProductsInRacks.bind(controller));
router.post("/", validateRequest.body(createRackSchema), controller.create.bind(controller));
router.put("/:id", validateRequest.body(updateRackSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
