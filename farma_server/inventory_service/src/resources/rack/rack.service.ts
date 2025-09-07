import { RackRepository } from "./rack.repository";
import { Rack } from "./rack.interface";

export class RackService {
  private rackRepo = new RackRepository();

  async getAll(): Promise<Rack[]> {
    return this.rackRepo.findAll();
  }

  async getById(id: string): Promise<Rack | undefined> {
    return this.rackRepo.findById(id);
  }

  async create(data: Omit<Rack, "id" | "created_at" | "updated_at">): Promise<Rack> {
    return this.rackRepo.create(data);
  }

  async update(id: string, data: Partial<Rack>): Promise<Rack | undefined> {
    return this.rackRepo.update(id, data);
  }

  async delete(id: string): Promise<number> {
    return this.rackRepo.delete(id);
  }
}
