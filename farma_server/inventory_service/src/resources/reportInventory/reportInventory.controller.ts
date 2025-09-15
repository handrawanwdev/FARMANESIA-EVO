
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
}
