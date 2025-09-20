
import knex from "../../database/knex";
import { Employee } from './employee.interface';

export class EmployeeRepository {
  constructor() {}

  // Define controller methods here
   async findAll(page: number = 1, limit: number = 10): Promise<{ data: Employee[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    let query = knex.from('employees').select('*');

    const queryCount = knex
      .count("* as total")
      .from(knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
  }

  async findById(id: string): Promise<Employee | null> {
    const employee = await knex('employees').where({ id }).first();
    return employee || null;
  }

  async create(employeeData: Partial<Employee>): Promise<Employee> {
    const trx = await knex.transaction();
    try {
      let employee_branches = employeeData.branches || [];
      let insertedBranches = employee_branches.map((item)=>({
        employee_id: employeeData.id,
        branch_id: item.branch_id,
      }));
      delete employeeData.branches;
      const [newEmployee] = await trx('employees')
        .insert(employeeData)
        .returning('*');
      if(insertedBranches.length > 0) {
        await trx('employee_branches').insert(insertedBranches);
      }
      await trx.commit();
      return newEmployee;
    } catch (error: any) {
      console.log(error);
      if(error.code === '23505') {
        throw new Error('Employee with the same unique field already exists.');
      } else if(error.code === '23503'){
        throw new Error(error.detail);
      }
      await trx.rollback();
      throw error;
    }
  }

  async update(id: string, employeeData: Partial<Employee>): Promise<Employee | null> {
    const trx = await knex.transaction();
    try {
      let employee_branches = employeeData.branches || [];
      let insertedBranches = employee_branches.map((item)=>({
        employee_id: id,
        branch_id: item.branch_id,
      }));
      delete employeeData.branches;
      await trx('employee_branches').where({ employee_id: id }).del();
      if(insertedBranches.length > 0) {
        await trx('employee_branches').insert(insertedBranches);
      }
      const [updatedEmployee] = await trx('employees')
        .where({ id })
        .update(employeeData)
        .returning('*');
      await trx.commit();
      return updatedEmployee || null;
    } catch (error: any) {
      console.log(error);
      if(error.code === '23505') {
        throw new Error('Employee with the same unique field already exists.');
      } else if(error.code === '23503'){
        throw new Error(error.detail);
      }
      await trx.rollback();
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const rowsAffected = await knex('employees').where({ id }).del();
    return rowsAffected > 0;
  }
}