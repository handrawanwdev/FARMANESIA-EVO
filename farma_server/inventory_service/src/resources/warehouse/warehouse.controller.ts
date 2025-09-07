import { Request, Response } from "express";
import { WarehouseService } from "./warehouse.service";
import { createWarehouseSchema, updateWarehouseSchema } from "./warehouse.schema";

export class WarehouseController {
  private warehouseService = new WarehouseService();
  constructor() {}

  getAll = async (req: Request, res: Response) => {
    const { page, limit } = req.query;
    const data = await this.warehouseService.getAll(Number(page), Number(limit));
    res.json(data);
  };

  getById = async (req: Request, res: Response) => {
    const { id } = req.params;
    const data = await this.warehouseService.getById(id);
    if (!data) return res.status(404).json({ message: "Warehouse not found" });
    res.json(data);
  };

  create = async (req: Request, res: Response) => {
    const { error, value } = createWarehouseSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const created = await this.warehouseService.create(value);
    res.status(201).json(created);
  };

  update = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { error, value } = updateWarehouseSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const updated = await this.warehouseService.update(id, value);
    if (!updated) return res.status(404).json({ message: "Warehouse not found" });
    res.json(updated);
  };

  delete = async (req: Request, res: Response) => {
    const { id } = req.params;
    const deleted = await this.warehouseService.delete(id);
    if (!deleted) return res.status(404).json({ message: "Warehouse not found" });
    res.json({ message: "Warehouse deleted successfully" });
  };
}
