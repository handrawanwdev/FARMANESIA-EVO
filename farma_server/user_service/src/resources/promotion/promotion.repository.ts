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

  async getAllPromotions() {
    return this.knex("promotions").select("*");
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
    return row;
  }

  // Bundle Products
  async createBundleProducts(data: IPromotionBundleProduct[]) {
    return this.knex("promotion_bundle_products").insert(data).returning("*");
  }
}
