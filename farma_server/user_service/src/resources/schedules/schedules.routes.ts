// schedule.routes.ts
import { Router } from "express";
import { tenantMiddleware } from "../../middlewares/tenant.middleware";
import { validateRequest } from "../../middlewares/validate";
import { scheduleSchema, scheduleUpdateSchema, scheduleIdParamSchema, scheduleCalendarQuerySchema } from "./schedules.schema";
import { ScheduleController } from "./schedules.controller";

const controller = new ScheduleController();

const router = Router();

router.post("/", tenantMiddleware, validateRequest.body(scheduleSchema), controller.create.bind(controller));
router.get("/", tenantMiddleware, controller.getAll.bind(controller));
router.get("/employee/:employee_id", tenantMiddleware, controller.findByEmployeeId.bind(controller));
router.get("/calendar", tenantMiddleware,validateRequest.query(scheduleCalendarQuerySchema), controller.getCalendarEvents.bind(controller));
router.get("/:id", tenantMiddleware, validateRequest.param(scheduleIdParamSchema), controller.getById.bind(controller));
router.put("/:id", tenantMiddleware, validateRequest.param(scheduleIdParamSchema), validateRequest.body(scheduleUpdateSchema), controller.update.bind(controller));
router.delete("/:id", tenantMiddleware, validateRequest.param(scheduleIdParamSchema), controller.delete.bind(controller));

export default router;
