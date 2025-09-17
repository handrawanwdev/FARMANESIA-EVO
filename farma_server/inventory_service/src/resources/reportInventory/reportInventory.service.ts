import { ReportInventoryRepository } from "./reportInventory.repository";
import { ReportInventory } from "./reportInventory.interface";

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

  async getHighValueProducts(page: number = 1, limit: number = 10) {
    try {
      const result = await this.repo.getHighValueProducts(page, limit);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getCategorySummary() {
    try {
      const result = await this.repo.getCategorySummary();
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getStockMovements(tenantId?: string) {
    try {
      const result = await this.repo.getStockMovements(tenantId);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getStockDeficit(tenantId?: string) {
    try {
      const result = await this.repo.getStockDeficit(tenantId);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getStocktakeSummary(tenantId?: string) {
    try {
      const result = await this.repo.getStocktakeSummary(tenantId);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getTotalInventoryValue() {
    try {
      const result = await this.repo.getTotalInventoryValue();
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getCategoryTrend() {
    try {
      const result = await this.repo.getCategoryTrend();
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getAnalysisProduct(tenantId?: string) {
    try {
      const result = await this.repo.getAnalysisProduct(tenantId);
      return result;
    } catch (error) {
      throw error;
    }
  }

  async warehouseProductCount(warehouseId?: string) {
    try {
      const result = await this.repo.warehouseProductCount(warehouseId);
      return result;
    } catch (error) {
      throw error;
    }
  }

}
