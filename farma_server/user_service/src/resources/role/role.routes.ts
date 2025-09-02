// role.routes.ts
import { Router } from "express";
import { RoleController } from "./role.controller";
import { validateRequest } from "../../middlewares/validate";
import { createRoleSchema, updateRoleSchema } from "./role.schema";

const router = Router();
const controller = new RoleController();

router.post("/", validateRequest.body(createRoleSchema), controller.create.bind(controller));
router.get("/", controller.findAll.bind(controller));
router.get("/:id", controller.findById.bind(controller));
router.put("/:id", validateRequest.body(updateRoleSchema), controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));
router.post("/assign-permission", controller.assignPermission.bind(controller));

export default router;
