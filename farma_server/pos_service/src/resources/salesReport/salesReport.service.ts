
import { SalesReportRepository } from './salesReport.repository';
import { SalesReport } from './salesReport.interface';

export class SalesReportService {
  private repo = new SalesReportRepository();

  constructor() {}

  // Define service methods here
}
