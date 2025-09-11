
import { Request, Response } from "express";
import { CustomersService } from './customers.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class CustomersController {
  private service = new CustomersService();

  constructor() {}

  // Define controller methods here
}
