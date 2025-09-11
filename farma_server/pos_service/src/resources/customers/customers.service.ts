
import { CustomersRepository } from './customers.repository';
import { Customers } from './customers.interface';

export class CustomersService {
  private repo = new CustomersRepository();

  constructor() {}

  // Define service methods here
  async findAll(page: number = 1, limit: number = 10, /* tenantId?: string */): Promise<{ data: Customers[]; total: number; page: number; limit: number }> {
    return this.repo.findAll(page, limit /* , tenantId */);
  }

  async findById(id: string, /* tenantId?: string */): Promise<Customers | null> {
    return this.repo.findById(id /* , tenantId */);
  }

  async create(customer: Partial<Customers>, /* tenantId?: string */): Promise<Customers> {
    // You can add tenantId to customer object if needed
    return this.repo.create(customer /* , tenantId */);
  }

  async update(id: string, customer: Partial<Customers>, /* tenantId?: string */): Promise<Customers | null> {
    return this.repo.update(id, customer /* , tenantId */);
  }

  async delete(id: string, /* tenantId?: string */): Promise<boolean> {
    return this.repo.delete(id /* , tenantId */);
  }
}
