
import { Request, Response } from "express";
import { PurchaseReceiptsService } from './purchaseReceipts.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class PurchaseReceiptsController {
  private service = new PurchaseReceiptsService();

  constructor() {}

  // Define controller methods here
}
