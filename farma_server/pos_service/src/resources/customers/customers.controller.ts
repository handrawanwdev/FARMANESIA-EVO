
import { Request, Response } from "express";
import { CustomersService } from './customers.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class CustomersController {
  private service = new CustomersService();

  constructor() {}

  // Define controller methods here
  async getAllCustomers(req: Request, res: Response): Promise<void> {
    try {
      // const tenantId = req.headers["x-tenant-id"] as string;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;

      // You can pass tenantId to the service method if needed
      const customers = await this.service.findAll(page, limit, /* tenantId */);
      ResponseHandler.ok(customers, res, "Customers retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || "Failed to retrieve customers");
    }
  }

  async getCustomerById(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id;
      // const tenantId = req.headers["x-tenant-id"] as string;

      const customer = await this.service.findById(id, /* tenantId */);
      if (customer) {
        ResponseHandler.ok(customer, res, "Customer retrieved successfully");
      } else {
        ResponseHandler.notFound({}, res, "Customer not found");
      }
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || "Failed to retrieve customer");
    }
  }

  async createCustomer(req: Request, res: Response): Promise<void> {
    try {
      const customerData = req.body;
      // const tenantId = req.headers["x-tenant-id"] as string;

      const newCustomer = await this.service.create({
        full_name: customerData.full_name,
        email: customerData.email,
        phone: customerData.phone,
        address: customerData.address,
        customer_groups_id: customerData.customer_groups_id,
      }, /* tenantId */);
      ResponseHandler.created(newCustomer, res, "Customer created successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || "Failed to create customer");
    }
  }

  async updateCustomer(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id;
      const customerData = req.body;
      // const tenantId = req.headers["x-tenant-id"] as string;

      const updatedCustomer = await this.service.update(id, customerData, /* tenantId */);
      if (updatedCustomer) {
        ResponseHandler.ok(updatedCustomer, res, "Customer updated successfully");
      } else {
        ResponseHandler.notFound({}, res, "Customer not found");
      }
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || "Failed to update customer");
    }
  }

  async deleteCustomer(req: Request, res: Response): Promise<void> {
    try {
      const id = req.params.id;
      // const tenantId = req.headers["x-tenant-id"] as string;
      const deleted = await this.service.delete(id, /* tenantId */);
      if (deleted) {
        ResponseHandler.ok(null, res, "Customer deleted successfully");
      } else {
        ResponseHandler.notFound({}, res, "Customer not found");
      }
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || "Failed to delete customer");
    }
  }
}
