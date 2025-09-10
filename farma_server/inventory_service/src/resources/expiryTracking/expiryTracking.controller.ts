
import { Request, Response } from "express";
import { ExpiryTrackingService } from './expiryTracking.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ExpiryTrackingController {
  private service = new ExpiryTrackingService();

  constructor() {}

  // Define controller methods here

  async getSummaryExpiryTracking(req: Request, res: Response) {
    try {
      const tenantId = req.params.tenantId;
      const data = await this.service.getSummaryExpiryTracking(tenantId);
      return ResponseHandler.ok(data, res, "Fetched summary expiry tracking successfully");
    } catch (error: any) {
      console.log(error);
      return ResponseHandler.error(null, res, error.message || "Internal Server Error");
    }
  }

  async getAllExpiryTrackings(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const data = await this.service.getAllExpiryTrackings(page, limit, req.query.queryParams);
      return ResponseHandler.ok(data, res, "Fetched all expiry trackings successfully");
    } catch (error: any) {
      console.log(error);
      return ResponseHandler.error(null, res, error.message || "Internal Server Error");
    }
  }
}
