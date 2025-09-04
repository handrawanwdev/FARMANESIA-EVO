// productPackaging.service.ts
import { ProductPackagingRepository } from "./productPackaging.repository";
import { ProductPackagingLevel } from "./productPackaging.interface";

export class ProductPackagingService {
  private repo: ProductPackagingRepository;

  constructor() {
    this.repo = new ProductPackagingRepository();
  }

  async create(data: Partial<ProductPackagingLevel>) {
    return this.repo.create(data);
  }

  async findAll(productId?: string) {
    return this.repo.findAll(productId);
  }

  async findById(id: string) {
    return this.repo.findById(id);
  }

  async update(id: string, data: Partial<ProductPackagingLevel>) {
    return this.repo.update(id, data);
  }

  async delete(id: string) {
    return this.repo.delete(id);
  }
}
