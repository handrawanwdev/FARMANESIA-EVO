import { DrugRegulationRepository } from "./drugRegulation.repository";
import { DrugRegulation } from "./drugRegulation.interface";

export class DrugRegulationService {
  private repo = new DrugRegulationRepository();

  async create(data: Partial<DrugRegulation>) {
    return this.repo.create(data);
  }

  async findAll(filter?: Partial<DrugRegulation>, page?: number, limit?: number) {
    return this.repo.findAll(filter, page, limit);
  }

  async findById(id: string) {
    return this.repo.findById(id);
  }

  async update(id: string, data: Partial<DrugRegulation>) {
    return this.repo.update(id, data);
  }

  async delete(id: string) {
    return this.repo.delete(id);
  }
}
