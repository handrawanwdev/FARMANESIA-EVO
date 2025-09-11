
import { Request, Response } from "express";
import { SalesReportService } from './salesReport.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class SalesReportController {
  private service = new SalesReportService();

  constructor() {}

  // Define controller methods here
}
