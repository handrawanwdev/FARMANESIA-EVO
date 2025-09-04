// productPackaging.repository.ts
import knex from "../../database/knex";
import { ProductPackagingLevel } from "./productPackaging.interface";

export class ProductPackagingRepository {
  private tableName = "product_packaging_levels";

  async create(data: Partial<ProductPackagingLevel>) {
    const [row] = await knex(this.tableName).insert(data).returning("*");
    return row;
  }

  async createTransaction(trx: any, data: Partial<ProductPackagingLevel>) {
    const [row] = await trx(this.tableName).insert(data).returning("*");
    return row;
  }

  async createTxMany(
    trx: any,
    data: Partial<ProductPackagingLevel>[]
  ) {
    const rows = await trx(this.tableName).insert(data).returning("*");
    return rows;
  }

  async findAll(productId?: string) {
    let query = knex<ProductPackagingLevel>(this.tableName).whereNull("deleted_at");
    if (productId) query = query.andWhere("product_id", productId);
    return query.select("*").orderBy("created_at", "asc");
  }

  async findById(id: string) {
    return knex<ProductPackagingLevel>(this.tableName)
      .where({ id })
      .whereNull("deleted_at")
      .first();
  }

  async update(id: string, data: Partial<ProductPackagingLevel>) {
    const [row] = await knex(this.tableName)
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return row;
  }

  async delete(id: string) {
    return knex(this.tableName)
      .where({ id })
      .update({ deleted_at: knex.fn.now() });
  }
}
