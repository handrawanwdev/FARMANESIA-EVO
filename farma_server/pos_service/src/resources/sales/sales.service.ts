
import { SalesRepository } from './sales.repository';
import { SaleItems, Sales } from './sales.interface';

import { Knex } from "knex";
export class SalesService {
  private repo = new SalesRepository();

  constructor() {}

  // Define service methods here
  async getSalesInventory(tenantId: string, search?: any, status_expiry?: string, customerId?: string): Promise<Sales[]> {
    return this.repo.getSalesInventory(tenantId, search, status_expiry, customerId);
  }

  async createSale(trx: Knex.Transaction, tenantId: string, saleData: Partial<Sales>): Promise<Sales> {
    return this.repo.createSale(trx, tenantId, saleData);
  }

  async addSaleItems(trx: Knex.Transaction, tenantId: string, saleId: string, items: Partial<SaleItems>[]): Promise<SaleItems[]> {
    return this.repo.addSaleItems(trx, tenantId, saleId, items);
  }

  async getSaleById(tenantId: string, saleId: string): Promise<Sales | null> {
    return this.repo.getSaleById(tenantId, saleId);
  }

  async getSaleItems(tenantId: string, saleId: string): Promise<SaleItems[]> {
    return this.repo.getSaleItems(tenantId, saleId);
  }

}
