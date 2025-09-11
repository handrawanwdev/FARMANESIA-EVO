import knex from "../../database/knex";
import { ProductCategory } from "./productCategory.interface";

export class ProductCategoryRepository {
  async create(data: Partial<ProductCategory>) {
    const [category] = await knex("product_categories")
      .insert(data)
      .returning("*");
    return category;
  }

  async findAll(
    filter: Partial<ProductCategory> = {},
    page: number = 1,
    limit: number = 10
  ) {
    const offset = (page - 1) * limit;
    const query = knex<ProductCategory>("product_categories").where(filter);

    const totalResult = await query.clone().count<{ count: string }>("id as count").first();
    
    const total = totalResult ? parseInt(totalResult.count, 10) : 0;

    const data = await query.offset(offset).limit(limit).select("*");

    return { total, page, limit, data };
  }

  async findById(id: string) {
    return knex<ProductCategory>("product_categories").where({ id }).first();
  }

  async update(id: string, data: Partial<ProductCategory>) {
    const [category] = await knex("product_categories")
      .where({ id })
      .update({ ...data })
      .returning("*");
    return category;
  }

  async delete(id: string) {
    return knex("product_categories").where({ id }).del();
  }
}
