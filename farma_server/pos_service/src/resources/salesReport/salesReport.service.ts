
import { SalesReportRepository } from './salesReport.repository';
import { SalesReport } from './salesReport.interface';

export class SalesReportService {
  private repo = new SalesReportRepository();

  constructor() {}

  // Define service methods here
  async getSalesLatest() {
    return this.repo.getSalesLatest();
  }

  async getSummarySalesReport() {
    return this.repo.getSummarySalesLatest();
  }

  async getSummarySales() {
    return this.repo.getSummarySales();
  }
}
