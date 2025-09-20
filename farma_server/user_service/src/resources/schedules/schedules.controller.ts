// schedules.controller.ts
import { Request, Response } from "express";
import { ScheduleService } from "./schedules.service";

import {
  responseHandler as ResponseHandler
} from "../../utils/responseHandler";

export class ScheduleController {
  private service = new ScheduleService();

  async create(req: Request, res: Response) {
    try {
      const tenantId = req.headers["x-tenant-id"] as string;
      const result = await this.service.create({...req.body, tenant_id: tenantId });
      ResponseHandler.ok(result, res, "Schedule created successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Error creating schedule");
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const tenantId = req.headers["x-tenant-id"] as string;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const queryParams = req.query;
      queryParams.tenant_id = tenantId;
      const result = await this.service.getAll(page, limit, queryParams);
      ResponseHandler.ok(result, res, "Schedules fetched successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Error fetching schedules");
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const result = await this.service.getById(req.params.id);
      if (!result) return ResponseHandler.notFound(null, res, "Schedule not found");
      ResponseHandler.ok(result, res, "Schedule fetched successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Error fetching schedule");
    }
  }

  async update(req: Request, res: Response) {
    try {
      const tenantId = req.headers["x-tenant-id"] as string;
      const result = await this.service.update(req.params.id, req.body);
      ResponseHandler.ok(result, res, "Schedule updated successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Error updating schedule");
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.service.delete(req.params.id);
      ResponseHandler.ok(null, res, "Schedule deleted successfully");
    } catch (err: any) {
      console.log(err);
      ResponseHandler.error(err, res, err.message || "Error deleting schedule");
    }
  }
}
