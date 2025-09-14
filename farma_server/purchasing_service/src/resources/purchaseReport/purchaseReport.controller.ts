
import { Request, Response } from "express";
import { PurchaseReportService } from './purchaseReport.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class PurchaseReportController {
  private service = new PurchaseReportService();

  constructor() {}

  // Define controller methods here
  async purchaseShippingReport(req: Request, res: Response) {
    try {
      const filter = req.query;
      const result = await this.service.purchaseShippingReport(filter);
      return ResponseHandler.ok(result, res, "Successfully fetched purchase shipping report");
    } catch (error: any) {
      console.log("Error in purchaseShippingReport controller:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to fetch purchase shipping report");
    }
  }

  async purchasePeriodReport(req: Request, res: Response) {
    try {
      const filter = req.query;
      const result = await this.service.purchasePeriodReport(filter);
      return ResponseHandler.ok(result, res, "Successfully fetched purchase period report");
    } catch (error: any) {
      console.log("Error in purchasePeriodReport controller:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to fetch purchase period report");
    }
  }

  async getLowStockSummary(req: Request, res: Response) { 
    try {
      const filter = req.query;
      const result = await this.service.getLowStockSummary(filter);
      return ResponseHandler.ok(result, res, "Successfully fetched low stock summary");
    } catch (error: any) {
      console.log("Error in getLowStockSummary controller:", error);
      return ResponseHandler.error(error, res, error.message || "Failed to fetch low stock summary");
    }
  }

}
