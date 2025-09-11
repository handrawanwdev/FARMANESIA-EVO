
import { CustomersRepository } from './customers.repository';
import { Customers } from './customers.interface';

export class CustomersService {
  private repo = new CustomersRepository();

  constructor() {}

  // Define service methods here
}
