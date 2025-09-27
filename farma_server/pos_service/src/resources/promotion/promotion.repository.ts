// promotion.repository.ts
import knex from "../../database/knex";
import { IPromotion, IPromotionBuyXGetY, IPromotionBundleProduct } from "./promotion.interface";

export class PromotionRepository {
  private knex = knex;

  // Promotion
  async createPromotion(promo: IPromotion) {
    const [row] = await this.knex("promotions").insert(promo).returning("*");
    return row;
  }

  async getAllPromotions(page: number = 1, limit: number = 10): Promise<{ data: IPromotion[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    let query = knex('promotions').select([
      '*',
    ]);

    const queryCount = knex
      .count("* as total")
      .from(knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
  }

  async getPromotionById(id: string) {
    return this.knex("promotions").where({ id }).first();
  }

  async updatePromotion(id: string, data: Partial<IPromotion>) {
    const [row] = await this.knex("promotions")
      .where({ id })
      .update({ ...data, updated_at: this.knex.fn.now() })
      .returning("*");
    return row;
  }

  async deletePromotion(id: string) {
    return this.knex("promotions").where({ id }).del();
  }

  // Buy X Get Y
  async createBuyXGetY(data: IPromotionBuyXGetY) {
    const [row] = await this.knex("promotion_buy_x_get_y").insert(data).returning("*");
    await this.knex("promotion_buy_x_get_y_products").where({ promotion_buy_x_get_y_id: row.id }).del();
    // await this.knex("promotion_buy_x_get_y_products").insert(data.products.map(product_id => ({
    //   promotion_buy_x_get_y_id: row.id,
    //   product_id
    // })));
    return row;
  }

  // Bundle Products
  async createBundleProducts(data: IPromotionBundleProduct[]) {
    return this.knex("promotion_bundle_products").insert(data).returning("*");
  }
}
