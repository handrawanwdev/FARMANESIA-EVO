
import { Request, Response } from "express";
import { ReportInventoryService } from './reportInventory.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ReportInventoryController {
  private service = new ReportInventoryService();

  constructor() {}

  // Define controller methods here
  async getInventoryValuationByCategory(req: Request, res: Response) {
    try {
      const result = await this.service.getInventoryValuationByCategory();
      return ResponseHandler.ok(result, res, "Successfully retrieved inventory valuation by category");
    } catch (error: any) {
      console.log("Error in getInventoryValuationByCategory:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve inventory valuation by category");
    }
  }

  async getHighValueProducts(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await this.service.getHighValueProducts(page, limit);
      return ResponseHandler.ok(result, res, "Successfully retrieved high value products");
    } catch (error: any) {
      console.log("Error in getHighValueProducts:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve high value products");
    }
  }

  async getCategorySummary(req: Request, res: Response) {
    try {
      const result = await this.service.getCategorySummary();
      return ResponseHandler.ok(result, res, "Successfully retrieved category summary");
    } catch (error: any) {
      console.log("Error in getCategorySummary:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve category summary");
    }
  }

  async getStockMovements(req: Request, res: Response) {
    try {
      // const tenantId = req.query.tenantId as string;
      const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46";
      const result = await this.service.getStockMovements(tenantId);
      return ResponseHandler.ok(result, res, "Successfully retrieved stock movements");
    } catch (error: any) {
      console.log("Error in getStockMovements:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve stock movements");
    }
  }

  async getStockDeficit(req: Request, res: Response) {
    try {
      // const tenantId = req.query.tenantId as string;
      const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46";
      const result = await this.service.getStockDeficit(tenantId);
      return ResponseHandler.ok(result, res, "Successfully retrieved stock deficit");
    } catch (error: any) {
      console.log("Error in getStockDeficit:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve stock deficit");
    }
  }
}
