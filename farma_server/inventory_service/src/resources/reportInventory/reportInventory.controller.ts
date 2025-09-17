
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

  async getStocktakeSummary(req: Request, res: Response) {
    try {
      // const tenantId = req.query.tenantId as string;
      const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46";
      const result = await this.service.getStocktakeSummary(tenantId);
      return ResponseHandler.ok(result, res, "Successfully retrieved stocktake summary");
    } catch (error: any) {
      console.log("Error in getStocktakeSummary:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve stocktake summary");
    }
  }

  async getTotalInventoryValue(req: Request, res: Response) {
    try {
      const result = await this.service.getTotalInventoryValue();
      return ResponseHandler.ok(result, res, "Successfully retrieved total inventory value");
    } catch (error: any) {
      console.log("Error in getTotalInventoryValue:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve total inventory value");
    }
  }

  async getCategoryTrend(req: Request, res: Response) {
    try {
      const result = await this.service.getCategoryTrend();
      return ResponseHandler.ok(result, res, "Successfully retrieved category trend");
    } catch (error: any) {
      console.log("Error in getCategoryTrend:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve category trend");
    }
  }

  async getAnalysisProduct(req: Request, res: Response) {
    try {
      // const tenantId = req.query.tenantId as string;
      const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46";
      const result = await this.service.getAnalysisProduct(tenantId);
      return ResponseHandler.ok(result, res, "Successfully retrieved analysis product");
    } catch (error: any) {
      console.log("Error in getAnalysisProduct:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve analysis product");
    }
  }

  async warehouseProductCount(req: Request, res: Response) {
    try {
      const warehouseId = req.query.warehouseId as string | undefined;
      const result = await this.service.warehouseProductCount(warehouseId);
      return ResponseHandler.ok(result, res, "Successfully retrieved warehouse product count");
    } catch (error: any) {
      console.log("Error in warehouseProductCount:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to retrieve warehouse product count");
    }
  }
  
}
