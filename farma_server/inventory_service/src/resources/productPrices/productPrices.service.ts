import { ProductPriceRepository } from "./productPrices.repository";
import { ProductPrice } from "./productPrices.interface";

export class ProductPriceService {
  private repo = new ProductPriceRepository();

  async create(data: Partial<ProductPrice>) {
    return this.repo.create(data);
  }

  async findAll(filter?: Partial<ProductPrice>, page?: number, limit?: number) {
    return this.repo.findAll(filter, page, limit);
  }

  async findById(id: string) {
    return this.repo.findById(id);
  }

  async update(id: string, data: Partial<ProductPrice>) {
    return this.repo.update(id, data);
  }

  async delete(id: string) {
    return this.repo.delete(id);
  }
}
