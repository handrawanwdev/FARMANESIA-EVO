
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

  async getHistoryPromoAndVoucher(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, ...queryParams } = req.query;
      const data = await this.service.getHistoryPromoAndVoucher(Number(page), Number(limit), queryParams);
      return ResponseHandler.ok(data , res, "Success retrieving history promo and voucher");
    } catch (error) {
      console.error("Error in getHistoryPromoAndVoucher: ", error);
      return ResponseHandler.error(null, res, "Failed to retrieve history promo and voucher");
    }
  }

  async getHistorySummaryPromoAndVoucher(req: Request, res: Response) {
    try {
      const data = await this.service.getHistorySummaryPromoAndVoucher();
      return ResponseHandler.ok(data , res, "Success retrieving history summary promo and voucher");
    } catch (error) {
      console.error("Error in getHistorySummaryPromoAndVoucher: ", error);
      return ResponseHandler.error(null, res, "Failed to retrieve history summary promo and voucher");
    }
  }
}
