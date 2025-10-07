import { Request, Response } from "express";
import { IncomeService } from "./income.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import fs from "fs";
import path from "path";

export class IncomeController {
  private service = new IncomeService();

  constructor() {}

  async create(req: Request, res: Response) {
    try {
      let body = req.body;

      if (req.file) {
        body.receipt_file =
          (global as any).__host +
          "/file-readers/read/" +
          (req.file as any).filename;
      }

      const result = await this.service.createIncome(body);

      return ResponseHandler.ok(result, res);
    } catch (error: any) {
      console.log("Error income: ", error);
      return ResponseHandler.error({}, res, error.message);
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const result = await this.service.getAllIncome();
      return ResponseHandler.ok(result, res);
    } catch (error: any) {
      console.log("Error income: ", error);
      return ResponseHandler.error({}, res, error.message);
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const result = await this.service.getIncomeById(req.params.id);
      if (!result) return ResponseHandler.notFound({}, res, "Income not found");
      return ResponseHandler.ok(result, res);
    } catch (error: any) {
      console.log("Error income: ", error);
      return ResponseHandler.error({}, res, error.message);
    }
  }

  async update(req: Request, res: Response) {
    try {
       let body = req.body;
      
       if (req.file) {
        body.file =
          (global as any).__host +
          "/file-readers/read/" +
          (req.file as any).filename;
        const oldData = await this.service.getIncomeById(req.params.id);
        if (oldData?.receipt_file) {
          const filePath = path.join(
            (global as any).__basedir,
            "uploaded",
            path.basename(oldData.receipt_file)
          );
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      }

      const result = await this.service.updateIncome(
        req.params.id,
        req.body
      );

      if (!result) return ResponseHandler.notFound({}, res, "Income not found");

      return ResponseHandler.ok(result, res);
    } catch (error: any) {
      console.log("Error income: ", error);
      return ResponseHandler.error({}, res, error.message);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const oldData = await this.service.getIncomeById(req.params.id);
      if (!oldData) return res.status(404).json({ message: "Income not found" });

      if (oldData?.receipt_file) {
        const filePath = path.join(
          (global as any).__basedir,
          "uploaded",
          path.basename(oldData.receipt_file)
        );
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }

      const deleted = await this.service.deleteIncome(req.params.id);
      
      return ResponseHandler.ok(deleted, res, "Income deleted successfully");
    } catch (error: any) {
      console.log("Error income: ", error);
      return ResponseHandler.error({}, res, error.message);
    }
  }

  
}
