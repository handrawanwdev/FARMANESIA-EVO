
import { ReportInventoryRepository } from './reportInventory.repository';
import { ReportInventory } from './reportInventory.interface';

export class ReportInventoryService {
  private repo = new ReportInventoryRepository();

  constructor() {}

  // Define service methods here
  async getInventoryValuationByCategory() {
    try {
      const result = await this.repo.getInventoryValuationByCategory();
      return result;
    } catch (error) {
      throw error;
    }
  }
}
