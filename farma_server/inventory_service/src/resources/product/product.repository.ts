// product.repository.ts
import knex from "../../database/knex";
import { Product } from "./product.interface";

export class ProductRepository {
  async createProduct(data: Partial<Product>) {
    const [product] = await knex("products").insert(data).returning("*");
    return product;
  }

  async getProducts() {
    return knex<Product>("products").select("*").whereNull("deletedAt");
  }

  async getProductById(id: string) {
    return knex<Product>("products").where({ id }).whereNull("deletedAt").first();
  }

  async updateProduct(id: string, data: Partial<Product>) {
    const [product] = await knex("products")
      .where({ id })
      .update({ ...data, updatedAt: knex.fn.now() })
      .returning("*");
    return product;
  }

  async deleteProduct(id: string) {
    // soft delete
    return knex("products").where({ id }).update({ deletedAt: knex.fn.now() });
  }
}
