
import { Request, Response } from "express";
import { SalesService } from './sales.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class SalesController {
  private service = new SalesService();

  constructor() {}

  // Define controller methods here
}
