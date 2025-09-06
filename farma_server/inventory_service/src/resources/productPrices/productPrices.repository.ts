import knex from "../../database/knex";
import { ProductPrice } from "./productPrices.interface";

export class ProductPriceRepository {
  async create(data: Partial<ProductPrice>) {
    const [price] = await knex("product_prices").insert(data).returning("*");
    return price;
  }

  async createTransaction(trx: any, data: Partial<ProductPrice>) {
    const [price] = await trx("product_prices").insert(data).returning("*");
    return price;
  }

  async createTxMany(trx: any, data: Partial<ProductPrice>[]) {
    const prices = await trx("product_prices").insert(data).returning("*");
    return prices;
  }

  async findAll(
    filter: Partial<ProductPrice> = {},
    page: number = 1,
    limit: number = 10
  ) {
    const offset = (page - 1) * limit;
    const query = knex<ProductPrice>("product_prices").where(filter);

    const totalResult = await query.clone().count<{ count: string }>("id as count");
    const total = totalResult ? parseInt(totalResult.count, 10) : 0;

    const data = await query.offset(offset).limit(limit).select("*");

    return { total, page, limit, data };
  }

  async findById(id: string) {
    return knex<ProductPrice>("product_prices").where({ id }).first();
  }

  async update(id: string, data: Partial<ProductPrice>) {
    const [price] = await knex("product_prices")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return price;
  }

  async delete(id: string) {
    return knex("product_prices").where({ id }).del();
  }

  async deleteByProductIdTx(trx: any, product_id: string) {
    return trx("product_prices").where({ product_id }).del();
  }
}
