
import { Request, Response } from "express";
import { ExpenseService } from './expense.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ExpenseController {
  private service = new ExpenseService();

  constructor() {}

  // Define controller methods here
  async create(req: Request, res: Response): Promise<void> {
    try {
      const expense = await this.service.create(req.body);
      ResponseHandler.ok(expense, res, "Expense created successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to create expense");
    }
  }

  async findAll(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await this.service.findAll(page, limit);
      ResponseHandler.ok(result, res, "Expenses retrieved successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to retrieve expenses");
    }
  }

  async findById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const expense = await this.service.findById(id);
      if (expense) {
        ResponseHandler.ok(expense, res, "Expense retrieved successfully");
      } else {
        ResponseHandler.notFound(null, res, "Expense not found");
      }
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to retrieve expense");
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const expense = await this.service.update(id, req.body);
      if (expense) {
        ResponseHandler.ok(expense, res, "Expense updated successfully");
      } else {
        ResponseHandler.notFound(null, res, "Expense not found");
      }
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to update expense");
    }
  }

  async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);
      const deletedCount = await this.service.delete(id);
      if (deletedCount > 0) {
        ResponseHandler.ok(null, res, "Expense deleted successfully");
      } else {
        ResponseHandler.notFound(null, res, "Expense not found");
      }
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to delete expense");
    }
  }

}
