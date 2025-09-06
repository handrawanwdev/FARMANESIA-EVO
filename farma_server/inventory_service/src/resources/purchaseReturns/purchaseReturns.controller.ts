
import { Request, Response } from "express";
import { PurchaseReturnsService } from './purchaseReturns.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class PurchaseReturnsController {
  private service = new PurchaseReturnsService();

  constructor() {}

  // Define controller methods here
}
