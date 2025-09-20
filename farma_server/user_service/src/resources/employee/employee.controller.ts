
import { Request, Response } from "express";
import { EmployeeService } from './employee.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import {
  hashPass
} from "../../utils/hashing";

import {
  v7 as uuidv7
} from "uuid";

export class EmployeeController {
  private service = new EmployeeService();

  constructor() {}

  // Define controller methods here
  async getAllEmployees(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const result = await this.service.getAllEmployees(page, limit);
      ResponseHandler.ok(result, res);
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to fetch employees");
    }
  }

  async getEmployeeById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const employee = await this.service.getEmployeeById(id);
      if (employee) {
        ResponseHandler.ok(employee, res);
      } else {
        ResponseHandler.notFound(null, res, "Employee not found");
      }
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to fetch employee");
    }
  }

  async createEmployee(req: Request, res: Response): Promise<void> {
    try {
      let employeeData = req.body;
      let password = hashPass(employeeData.password);
      employeeData.id = uuidv7();
      delete employeeData.password;
      const newEmployee = await this.service.createEmployee({...employeeData, password_hash: password });
      ResponseHandler.created(newEmployee, res);
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to create employee");
    }
  }

  async updateEmployee(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      let employeeData = req.body;
      let password = hashPass(employeeData.password);
      delete employeeData.password;
      const updatedEmployee = await this.service.updateEmployee(id, {...employeeData, password_hash: password });
      if (updatedEmployee) {
        ResponseHandler.ok(updatedEmployee, res);
      } else {
        ResponseHandler.notFound(null, res, "Employee not found");
      }
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to update employee");
    }
  }

  async deleteEmployee(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await this.service.deleteEmployee(id);
      if (deleted) {
        ResponseHandler.ok(null, res);
      } else {
        ResponseHandler.notFound(null, res, "Employee not found");
      }
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to delete employee");
    }
  }
  
}