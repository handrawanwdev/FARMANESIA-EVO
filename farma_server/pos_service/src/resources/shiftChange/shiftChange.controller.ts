
import { Request, Response } from "express";
import { ShiftChangeService } from './shiftChange.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ShiftChangeController {
  private service = new ShiftChangeService();

  constructor() {}

  // Define controller methods here
}
