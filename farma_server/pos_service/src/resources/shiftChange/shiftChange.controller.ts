import { Request, Response } from "express";
import { ShiftChangeService } from "./shiftChange.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import { validate as uuidValidate } from "uuid";
export class ShiftChangeController {
  private service = new ShiftChangeService();

  constructor() {}

  // Define controller methods here
  async createShiftChange(req: Request, res: Response) {
    try {
      // const tenantId = req.headers["x-tenant-id"] as string;
      // if (!tenantId) {
      //   ResponseHandler.error(null, res, "Missing X-Tenant-ID header");
      //   return;
      // }
      const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // For testing purposes
      const data = req.body;
      const result = await this.service.createShiftChange({
        ...data, tenant_id: tenantId,
      });
      ResponseHandler.ok(result, res, "Shift change created successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to create shift change"
      );
    }
  }

  async listShiftChanges(req: Request, res: Response) {
    try {
      const result = await this.service.listShiftChanges();
      ResponseHandler.ok(result, res, "Shift changes retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve shift changes"
      );
    }
  }

  async getActiveShift(req: Request, res: Response) {
    try {
      // const tenantId = req.headers["x-tenant-id"] as string;
      // if (!tenantId) {
      //   ResponseHandler.error(null, res, "Missing X-Tenant-ID header");
      //   return;
      // }
      const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // For testing purposes
      const result = await this.service.getActiveShift(tenantId);
      if (!result) {
        ResponseHandler.notFound(null, res, "No active shift found");
        return;
      }
      ResponseHandler.ok(result, res, "Active shift retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve active shift"
      );
    }
  }

  async getShiftChangeById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!uuidValidate(id)) {
        ResponseHandler.error(null, res, "Invalid UUID format");
        return;
      }
      const result = await this.service.getShiftChangeById(id);
      if (!result) {
        ResponseHandler.error(null, res, "Shift change not found");
        return;
      }
      ResponseHandler.ok(result, res, "Shift change retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve shift change"
      );
    }
  }

  async updateShiftChange(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!uuidValidate(id)) {
        ResponseHandler.error(null, res, "Invalid UUID format");
        return;
      }
      const data = req.body;
      const result = await this.service.updateShiftChange(id, data);
      if (!result) {
        ResponseHandler.error(null, res, "Shift change not found");
        return;
      }
      ResponseHandler.ok(result, res, "Shift change updated successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to update shift change"
      );
    }
  }

  async deleteShiftChange(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!uuidValidate(id)) {
        ResponseHandler.error(null, res, "Invalid UUID format");
        return;
      }
      await this.service.deleteShiftChange(id);
      ResponseHandler.ok(null, res, "Shift change deleted successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to delete shift change"
      );
    }
  }
}
