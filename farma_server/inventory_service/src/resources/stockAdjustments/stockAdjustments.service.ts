
import { StockAdjustmentsRepository } from './stockAdjustments.repository';
import { StockAdjustments, Adjustment } from './stockAdjustments.interface';
import { Knex } from 'knex';

export class StockAdjustmentsService {
  private repo = new StockAdjustmentsRepository();

  constructor() {}

  // Define service methods here
  async findAll(page: number = 1, limit: number = 10, search?: any): Promise<{ data: any[]; total: number; page: number; limit: number }> {
    return this.repo.findAll(page, limit ,search);
  }

  async createStockAdjustment(trx: Knex.Transaction, data: Partial<StockAdjustments>) {
    return this.repo.createStockAdjustment(trx, data);
  }

  async multiCreateStockAdjustments(trx: Knex.Transaction, data: Partial<StockAdjustments>[]) {
    return this.repo.multiCreateStockAdjustments(trx, data);
  }

  async createAdjustment(trx: Knex.Transaction, data: Partial<Adjustment>) {
    return this.repo.createAdjustment(trx, data);
  }

  async approveAdjustment(trx: Knex.Transaction, adjustmentId: string, approvedBy: string) {
    return this.repo.approveAdjustment(trx, adjustmentId, approvedBy);
  }

  async getStockAdjustmentById(id: number): Promise<StockAdjustments | null> {
    return this.repo.getStockAdjustmentById(id);
  }

  async getItemsAdjustment(adjustmentNumber: string) {
    return this.repo.getItemsAdjustment(adjustmentNumber);
  }

}
