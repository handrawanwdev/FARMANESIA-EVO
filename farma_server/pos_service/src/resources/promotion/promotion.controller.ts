// controller.ts
import { Request, Response } from "express";
import { PromotionService } from "./promotion.service";

import {
  responseHandler as ResponseHandler,
} from "../../utils/responseHandler";

export class PromotionController {

  private service = new PromotionService();

  async create(req: Request, res: Response) {
    try {
      const tenant_id = req.headers["x-tenant-id"] as string;
      const { buy_x_get_y, bundle_products, ...promoData } = req.body;
      promoData.tenant_id = tenant_id;
  
      const promo = await this.service.createPromotion(promoData, buy_x_get_y, bundle_products);
      ResponseHandler.ok(promo, res, "Promotion created successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to create promotion");
    }

  }

  async getAll(req: Request, res: Response) {
    try {
      const { page, limit } = req.query;
      const promos = await this.service.getAllPromotions(Number(page), Number(limit));
      ResponseHandler.ok(promos, res, "Promotions retrieved successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to retrieve promotions");
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const promo = await this.service.getPromotionById(req.params.id);
      if (!promo) return ResponseHandler.notFound(null, res, "Promotion not found");
      ResponseHandler.ok(promo, res, "Promotion retrieved successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to retrieve promotion");
    }
  }

  async update(req: Request, res: Response) {
    try {
      const updated = await this.service.updatePromotion(req.params.id, req.body);
      if (!updated) return ResponseHandler.notFound(null, res, "Promotion not found");
      ResponseHandler.ok(updated, res, "Promotion updated successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to update promotion");
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const deleted = await this.service.deletePromotion(req.params.id);
      if (!deleted) return ResponseHandler.notFound(null, res, "Promotion not found");
      ResponseHandler.ok(deleted, res, "Promotion deleted successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to delete promotion");
    }
  }
}
