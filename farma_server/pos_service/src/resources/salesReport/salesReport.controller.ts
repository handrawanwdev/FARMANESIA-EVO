
import { Request, Response } from "express";
import { SalesReportService } from './salesReport.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class SalesReportController {
  private service = new SalesReportService();

  constructor() {}

  // Define controller methods here
  async getSalesLatest(req: Request, res: Response) {
    try {
      const data = await this.service.getSalesLatest();
      return ResponseHandler.ok(data , res, "Success retrieving latest sales");
    } catch (error) {
      console.error("Error in getSalesLatest: ", error);
      return ResponseHandler.ok(null, res, "Failed to retrieve latest sales");
    }
  }

  async getSummarySalesReport(req: Request, res: Response) {
    try {
      const data = await this.service.getSummarySalesReport();
      return ResponseHandler.ok(data , res, "Success retrieving summary sales report");
    } catch (error) {
      console.error("Error in getSummarySalesReport: ", error);
      return ResponseHandler.ok(null, res, "Failed to retrieve summary sales report");
    }
  }

  async getSummarySales(req: Request, res: Response) {
    try {
      const data = await this.service.getSummarySales();
      return ResponseHandler.ok(data , res, "Success retrieving summary sales");
    } catch (error) {
      console.error("Error in getSummarySales: ", error);
      return ResponseHandler.ok(null, res, "Failed to retrieve summary sales");
    }
  }
}
