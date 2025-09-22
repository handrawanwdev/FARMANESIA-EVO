import { Request, Response } from "express";
import { ManufactureService } from "./manufacture.service";
import {
  createManufactureSchema,
  updateManufactureSchema,
} from "./manufacture.schema";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";
import {
  validate as uuidValidate
} from "uuid";

export class ManufactureController {
  private manufactureService = new ManufactureService();
  constructor() {}

  async getAll(req: Request, res: Response) {
    const { page, limit } = req.query;
    const data = await this.manufactureService.getAll(
      Number(page),
      Number(limit)
    );
    ResponseHandler.ok(data, res, "Manufactures retrieved successfully");
  }

  async getById(req: Request, res: Response) {
    const { id } = req.params;
    if (!uuidValidate(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
    const data = await this.manufactureService.getById(id);
    if (!data) return ResponseHandler.notFound(null, res, "Manufacture not found");
    ResponseHandler.ok(data, res, "Manufactures retrieved successfully");
  }

  async create(req: Request, res: Response) {
    const { error, value } = createManufactureSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const created = await this.manufactureService.create(value);
    ResponseHandler.created(created, res, "Manufacture created successfully");
  }

  async update(req: Request, res: Response) {
    const { id } = req.params;
    if (!uuidValidate(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
    const { error, value } = updateManufactureSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const updated = await this.manufactureService.update(id, value);
    if (!updated)
      return ResponseHandler.notFound(null, res, "Manufacture not found");
    ResponseHandler.ok(updated, res, "Manufacture updated successfully");
  }

  async delete(req: Request, res: Response) {
    const { id } = req.params;
    if (!uuidValidate(id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
    const deleted = await this.manufactureService.delete(id);
    if (!deleted) return ResponseHandler.notFound(null, res, "Manufacture not found");
    ResponseHandler.ok(deleted, res, "Manufacture deleted successfully");
  }
}
