import { RackRepository } from "./rack.repository";
import { Rack } from "./rack.interface";
export class RackService {
  private rackRepo = new RackRepository();

  async getAll(
    page: number,
    limit: number
  ): Promise<{ data: Rack[]; total: number; page: number; limit: number }> {
    return this.rackRepo.findAll(page, limit);
  }

  async getProductsInRacks(racksId: string): Promise<any[]> {
    return this.rackRepo.getProductsInRacks(racksId);
  }

  async getById(id: string): Promise<Rack | undefined> {
    return this.rackRepo.findById(id);
  }

  async create(
    data: Omit<Rack, "id" | "created_at" | "updated_at">
  ): Promise<Rack> {
    return this.rackRepo.create(data);
  }

  async update(id: string, data: Partial<Rack>): Promise<Rack | undefined> {
    return this.rackRepo.update(id, data);
  }

  async delete(id: string): Promise<number> {
    return this.rackRepo.delete(id);
  }
}
