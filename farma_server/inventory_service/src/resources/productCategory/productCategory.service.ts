import { ProductCategoryRepository } from "./productCategory.repository";
import { ProductCategory } from "./productCategory.interface";

export class ProductCategoryService {
  private repo = new ProductCategoryRepository();

  async create(data: Partial<ProductCategory>) {
    return this.repo.create(data);
  }

  async findAll(filter?: Partial<ProductCategory>, page?: number, limit?: number) {
    return this.repo.findAll(filter, page, limit);
  }

  async findById(id: string) {
    return this.repo.findById(id);
  }

  async update(id: string, data: Partial<ProductCategory>) {
    return this.repo.update(id, data);
  }

  async delete(id: string) {
    return this.repo.delete(id);
  }
}
