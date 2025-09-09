import { Request, Response } from "express";
import { RackService } from "./rack.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import { validate as validateUUID } from "uuid";

export class RackController {
  private rackService = new RackService();

  async getAll(req: Request, res: Response) {
    try {
      const { page, limit } = req.query;
      const data = await this.rackService.getAll(Number(page), Number(limit));
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message || "Internal Server Error");
    }
  }

  async getProductsInRacks(req: Request, res: Response) {
    try {
      const { rackId } = req.params;
      if (!validateUUID(rackId)) return ResponseHandler.bad(null, res, "Invalid UUID format");
      const data = await this.rackService.getProductsInRacks(rackId);
      ResponseHandler.ok(data, res, "Products retrieved successfully");
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message || "Internal Server Error");
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!validateUUID(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
      const data = await this.rackService.getById(id);
      if (!data) return ResponseHandler.notFound(null, res, "Rack not found");
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message || "Internal Server Error");
    }
  }

  async create(req: Request, res: Response) {
    try {
      const created = await this.rackService.create(req.body);
      ResponseHandler.created(created, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message || "Internal Server Error");
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!validateUUID(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
      const updated = await this.rackService.update(id, req.body);
      if (!updated)
        return ResponseHandler.notFound(null, res, "Rack not found");
      ResponseHandler.ok(updated, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message || "Internal Server Error");
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      if (!validateUUID(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
      const deleted = await this.rackService.delete(id);
      if (!deleted) return ResponseHandler.notFound(null, res, "Rack not found");
      ResponseHandler.ok({}, res, "Rack deleted successfully");
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message || "Internal Server Error");
    }
  }
}
