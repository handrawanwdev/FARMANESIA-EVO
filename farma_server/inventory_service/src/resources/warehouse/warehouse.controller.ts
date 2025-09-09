import { Request, Response } from "express";
import { WarehouseService } from "./warehouse.service";
import {
  createWarehouseSchema,
  updateWarehouseSchema,
} from "./warehouse.schema";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";
import {
  validate as uuidValidate
} from "uuid";

export class WarehouseController {
  private warehouseService = new WarehouseService();
  constructor() {}

  async getAll(req: Request, res: Response) {
    const { page, limit } = req.query;
    const data = await this.warehouseService.getAll(
      Number(page),
      Number(limit)
    );
    ResponseHandler.ok(data, res, "Warehouses retrieved successfully");
  }

  async getProductsInWarehouse(req: Request, res: Response) {
    try {
      const { warehouseId } = req.params;
      const data = await this.warehouseService.getProductsInWarehouse(warehouseId);
      ResponseHandler.ok(data, res, "Products retrieved successfully");
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message || "Internal Server Error");
    }
  }

  async getById(req: Request, res: Response) {
    const { id } = req.params;
    if (!uuidValidate(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
    const data = await this.warehouseService.getById(id);
    if (!data) return ResponseHandler.notFound(null, res, "Warehouse not found");
    ResponseHandler.ok(data, res, "Warehouses retrieved successfully");
  }

  async create(req: Request, res: Response) {
    const { error, value } = createWarehouseSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const created = await this.warehouseService.create(value);
    ResponseHandler.created(created, res, "Warehouse created successfully");
  }

  async update(req: Request, res: Response) {
    const { id } = req.params;
    if (!uuidValidate(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
    const { error, value } = updateWarehouseSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const updated = await this.warehouseService.update(id, value);
    if (!updated)
      return ResponseHandler.notFound(null, res, );
    ResponseHandler.ok(updated, res, "Warehouse updated successfully");
  }

  async delete(req: Request, res: Response) {
    const { id } = req.params;
    if (!uuidValidate(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
    const deleted = await this.warehouseService.delete(id);
    if (!deleted) return ResponseHandler.notFound(null, res, "Warehouse not found");
    ResponseHandler.ok(deleted, res, "Warehouse deleted successfully");
  }
}
