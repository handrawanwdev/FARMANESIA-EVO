
import { ExpenseRepository } from './expense.repository';
import { Expense } from './expense.interface';

export class ExpenseService {
  private repo = new ExpenseRepository();

  constructor() {}

  // Define service methods here
  async create(expense: Expense): Promise<Expense> {
    return this.repo.create(expense);
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: Expense[]; total: number; page: number; limit: number }> {
    return this.repo.findAll(page, limit);
  }

  async findById(id: string): Promise<Expense | null> {
    return this.repo.findById(id);
  }

  async update(id: string, expense: Partial<Expense>): Promise<Expense | null> {
    return this.repo.update(id, expense);
  }

  async delete(id: string): Promise<number> {
    return this.repo.delete(id);
  }
}
