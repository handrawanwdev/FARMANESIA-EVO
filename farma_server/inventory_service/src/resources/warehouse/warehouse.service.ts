import { WarehouseRepository } from "./warehouse.repository";
import { Warehouse } from "./warehouse.interface";

import {
  validate as isValidUUID
} from "uuid";

export class WarehouseService {
  private warehouseRepo = new WarehouseRepository();
  constructor() {}

  async getAll(page: number, limit: number): Promise<{ data: Warehouse[]; total: number; page: number; limit: number }> {
    return this.warehouseRepo.findAll(page, limit);
  }

  async getProductsInWarehouse(warehouseId: string): Promise<any[]> {
    if (!isValidUUID(warehouseId)) throw new Error("Invalid UUID format");
    return this.warehouseRepo.getProductsInWarehouse(warehouseId);
  }

  async getById(id: string): Promise<Warehouse | undefined> {
    if (!isValidUUID(id)) throw new Error("Invalid UUID format");
    return this.warehouseRepo.findById(id);
  }

  async create(data: Omit<Warehouse, "id" | "created_at" | "updated_at">): Promise<Warehouse> {
    return this.warehouseRepo.create(data);
  }

  async update(id: string, data: Partial<Warehouse>): Promise<Warehouse | undefined> {
    if (!isValidUUID(id)) throw new Error("Invalid UUID format");
    return this.warehouseRepo.update(id, data);
  }

  async delete(id: string): Promise<number> {
    if (!isValidUUID(id)) throw new Error("Invalid UUID format");
    return this.warehouseRepo.delete(id);
  }
}
