// service.ts
import { PromotionRepository } from "./promotion.repository";
import { IPromotion, IPromotionBuyXGetY, IPromotionBundleProduct } from "./promotion.interface";

export class PromotionService {
  private repository = new PromotionRepository();

  async createPromotion(data: IPromotion, buyXGetY?: IPromotionBuyXGetY, bundleProducts?: IPromotionBundleProduct[]) {
    const promo = await this.repository.createPromotion(data);

    if (buyXGetY && data.discount_type === "buy_x_get_y") {
      await this.repository.createBuyXGetY({ ...buyXGetY, promotion_id: promo.id! });
    }

    if (bundleProducts && data.discount_type === "bundle") {
      const productsWithPromoId = bundleProducts.map(p => ({ ...p, promotion_id: promo.id! }));
      await this.repository.createBundleProducts(productsWithPromoId);
    }

    return promo;
  }

  async getAllPromotions(page: number = 1, limit: number = 10) {
    return this.repository.getAllPromotions(page, limit);
  }

  async getPromotionById(id: string) {
    return this.repository.getPromotionById(id);
  }

  async updatePromotion(id: string, data: Partial<IPromotion>) {
    return this.repository.updatePromotion(id, data);
  }

  async deletePromotion(id: string) {
    return this.repository.deletePromotion(id);
  }
}
