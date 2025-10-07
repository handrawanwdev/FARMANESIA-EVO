import { IncomeRepository } from "./income.repository";
import { Income } from "./income.interface";

export class IncomeService {
  private repo = new IncomeRepository();

  constructor() {}

  createIncome(income: Income) {
    return this.repo.create(income);
  }

  getAllIncome() {
    return this.repo.findAll();
  }

  getIncomeById(id: string) {
    return this.repo.findById(id);
  }

  updateIncome(id: string, income: Partial<Income>) {
    return this.repo.update(id, income);
  }

  deleteIncome(id: string) {
    return this.repo.delete(id);
  }
}
