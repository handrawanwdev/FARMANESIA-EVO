// product.repository.ts
import { Knex } from "knex";
import knex from "../../database/knex";
import { Product } from "./product.interface";

export class ProductRepository {
  private table = "products";

  public knex = knex;

  async create(data: Partial<Product>): Promise<Product> {
    try {
      const [product] = await knex<Product>("products")
        .insert(data)
        .returning("*");
      return data as Product;
    } catch (error) {
      throw new Error("Failed to create product");
    }
  }

  async createTransaction(
    trx: Knex.Transaction,
    data: Partial<Product>
  ): Promise<Product> {
    const [product] = await trx<Product>(this.table)
      .insert(data)
      .returning("*");
    return product;
  }

  async createTxMany(
    trx: Knex.Transaction,
    data: Partial<Product>[]
  ): Promise<Product[]> {
    const products = await trx<Product>(this.table)
      .insert(data)
      .returning("*");
    return products;
  }

  async findAll(
    tenantId?: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Product[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;

    let baseQuery = knex<Product>(this.table).whereNull("deleted_at");
    if (tenantId) baseQuery = baseQuery.andWhere("tenant_id", tenantId);

    const totalResult = await baseQuery.clone().count<{ count: string }>("id as count").first();
    const total = totalResult ? parseInt(totalResult.count, 10) : 0;

    const data = await baseQuery
      .clone()
      .offset(offset)
      .limit(limit)
      .orderBy("created_at", "desc")
      .select("*");

    return { data, total, page, limit };
  }

  async findById(id: string): Promise<Product | undefined> {
    return knex<Product>(this.table)
      .where({ id })
      .whereNull("deleted_at")
      .first();
  }

  async update(
    id: string,
    data: Partial<Product>
  ): Promise<Product | undefined> {
    const [product] = await knex<Product>(this.table)
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return product;
  }

  async updateTransaction(
    trx: Knex.Transaction,
    id: string,
    data: Partial<Product>
  ): Promise<Product | undefined> {
    const [product] = await trx<Product>(this.table)
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return product;
  }

  async softDelete(id: string): Promise<number> {
    return knex<Product>(this.table)
      .where({ id })
      .update({ deleted_at: knex.fn.now() });
  }
}
