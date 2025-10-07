import { Request, Response } from "express";
import { ExpenseService } from "./expense.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import fs from "fs";
import path from "path";

export class ExpenseController {
  private service = new ExpenseService();

  constructor() {}

  // Define controller methods here
  async create(req: Request, res: Response) {
    try {
      let body = req.body;

      if (req.file) {
        body.receipt_file =
          (global as any).__host +
          "/file-readers/read/" +
          (req.file as any).filename;
      }

      const expense = await this.service.create(body);
      ResponseHandler.ok(expense, res, "Expense created successfully");
    } catch (error: any) {
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to create expense"
      );
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await this.service.findAll(page, limit);
      ResponseHandler.ok(result, res, "Expenses retrieved successfully");
    } catch (error: any) {
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve expenses"
      );
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const id = req.params.id;
      const expense = await this.service.findById(id);
      if (expense) {
        ResponseHandler.ok(expense, res, "Expense retrieved successfully");
      } else {
        ResponseHandler.notFound(null, res, "Expense not found");
      }
    } catch (error: any) {
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve expense"
      );
    }
  }

  async update(req: Request, res: Response) {
    try {
      const id = req.params.id;
      let body = req.body;

      if (req.file) {
        body.file =
          (global as any).__host +
          "/file-readers/read/" +
          (req.file as any).filename;
        const oldData = await this.service.findById(req.params.id);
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

      const expense = await this.service.update(id, body);
      if (expense) {
        ResponseHandler.ok(expense, res, "Expense updated successfully");
      } else {
        ResponseHandler.notFound(null, res, "Expense not found");
      }
    } catch (error: any) {
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to update expense"
      );
    }
  }

  async delete(req: Request, res: Response){
    try {
      const id = req.params.id;

      const oldData = await this.service.findById(req.params.id);
      if (!oldData) return ResponseHandler.notFound({}, res, "Expense not found");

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

      await this.service.delete(id);
      ResponseHandler.ok(null, res, "Expense deleted successfully");
    } catch (error: any) {
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to delete expense"
      );
    }
  }
}
