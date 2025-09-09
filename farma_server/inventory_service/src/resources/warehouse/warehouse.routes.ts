import { Router } from "express";
import { WarehouseController } from "./warehouse.controller";
import { 
createWarehouseSchema, updateWarehouseSchema
} from "./warehouse.schema";
import { validateRequest } from "../../middlewares/validate";

const controller = new WarehouseController();

const router = Router();

router.get("/", controller.getAll.bind(controller));
router.get("/:id", controller.getById.bind(controller));
// router.get("/products/:warehouseId", controller.getProductsInWarehouse.bind(controller));
router.post("/", validateRequest.body(createWarehouseSchema), controller.create.bind(controller));
router.put("/:id", validateRequest.body(updateWarehouseSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
