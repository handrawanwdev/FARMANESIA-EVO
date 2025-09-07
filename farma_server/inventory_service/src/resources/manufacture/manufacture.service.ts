import { ManufactureRepository } from "./manufacture.repository";
import { Manufacture } from "./manufacture.interface";

export class ManufactureService {
  private manufactureRepo = new ManufactureRepository();
  constructor() {}

  async getAll(page: number, limit: number): Promise<{ data: Manufacture[]; total: number; page: number; limit: number }> {
    return this.manufactureRepo.findAll(page, limit);
  }

  async getById(id: string): Promise<Manufacture | undefined> {
    return this.manufactureRepo.findById(id);
  }

  async create(data: Omit<Manufacture, "id" | "created_at" | "updated_at">): Promise<Manufacture> {
    return this.manufactureRepo.create(data);
  }

  async update(id: string, data: Partial<Manufacture>): Promise<Manufacture | undefined> {
    return this.manufactureRepo.update(id, data);
  }

  async delete(id: string): Promise<number> {
    return this.manufactureRepo.delete(id);
  }
}
