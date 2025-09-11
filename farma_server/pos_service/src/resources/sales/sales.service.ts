
import { SalesRepository } from './sales.repository';
import { Sales } from './sales.interface';

export class SalesService {
  private repo = new SalesRepository();

  constructor() {}

  // Define service methods here
}
