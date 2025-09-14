
import { PurchaseReportRepository } from './purchaseReport.repository';
import { PurchaseReport } from './purchaseReport.interface';

export class PurchaseReportService {
  private repo = new PurchaseReportRepository();

  constructor() {}

  // Define service methods here
  async purchaseShippingReport(filter?: any){
    const result = await this.repo.purchaseShippingReport(filter);
    return result;
  }
}
