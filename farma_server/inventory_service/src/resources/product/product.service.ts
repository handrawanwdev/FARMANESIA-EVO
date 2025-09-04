// product.service.ts
import { ProductRepository } from "./product.repository";
import { Product } from "./product.interface";

export class ProductService {
  private productRepo: ProductRepository;

  constructor() {
    this.productRepo = new ProductRepository();
  }

  async createProduct(data: Partial<Product>) {
    return this.productRepo.createProduct(data);
  }

  async getProducts() {
    return this.productRepo.getProducts();
  }

  async getProductById(id: string) {
    return this.productRepo.getProductById(id);
  }

  async updateProduct(id: string, data: Partial<Product>) {
    return this.productRepo.updateProduct(id, data);
  }

  async deleteProduct(id: string) {
    return this.productRepo.deleteProduct(id);
  }
}
