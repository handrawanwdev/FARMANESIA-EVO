import { Request, Response } from "express";
import { IncomeService } from "./income.service";
import { createIncomeSchema, updateIncomeSchema } from "./income.schema";

export class IncomeController {
  private service = new IncomeService();

  constructor() {}

  async create(req: Request, res: Response) {
    const { error, value } = createIncomeSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details });

    const result = await this.service.createIncome(value);
    res.status(201).json(result);
  }

  async getAll(req: Request, res: Response) {
    const result = await this.service.getAllIncome();
    res.json(result);
  }

  async getById(req: Request, res: Response) {
    const result = await this.service.getIncomeById(Number(req.params.id));
    if (!result) return res.status(404).json({ message: "Income not found" });
    res.json(result);
  }

  async update(req: Request, res: Response) {
    const { error, value } = updateIncomeSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details });

    const result = await this.service.updateIncome(Number(req.params.id), value);
    if (!result) return res.status(404).json({ message: "Income not found" });
    res.json(result);
  }

  async delete(req: Request, res: Response) {
    const deleted = await this.service.deleteIncome(Number(req.params.id));
    if (!deleted) return res.status(404).json({ message: "Income not found" });
    res.json({ message: "Income deleted successfully" });
  }
}
