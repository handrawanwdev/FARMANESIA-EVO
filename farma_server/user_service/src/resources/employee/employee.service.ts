
import { EmployeeRepository } from './employee.repository';
import { Employee } from './employee.interface';

export class EmployeeService {
  private repo = new EmployeeRepository();

  constructor() {}

  // Define service methods here
  async getAllEmployees(page: number = 1, limit: number = 10) {
    return this.repo.findAll(page, limit);
  }

  async getEmployeeById(id: string): Promise<Employee | null> {
    return this.repo.findById(id);
  }

  async createEmployee(employeeData: Partial<Employee>): Promise<Employee> {
    return this.repo.create(employeeData);
  }

  async updateEmployee(id: string, employeeData: Partial<Employee>): Promise<Employee | null> {
    return this.repo.update(id, employeeData);
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.repo.delete(id);
  }
}
