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

  getIncomeById(id: number) {
    return this.repo.findById(id);
  }

  updateIncome(id: number, income: Partial<Income>) {
    return this.repo.update(id, income);
  }

  deleteIncome(id: number) {
    return this.repo.delete(id);
  }
}
