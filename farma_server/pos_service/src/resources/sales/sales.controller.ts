
import { Request, Response } from "express";
import { SalesService } from './sales.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import knex from "../../database/knex";

import { 
  validate as uuidValidate
} from "uuid";

import {
  generateCode as generateInvoiceNumber
} from "../../utils/function";
export class SalesController {
  private service = new SalesService();

  constructor() {}

  // Define controller methods here
  async getSalesInventory(req: Request, res: Response): Promise<void> {
    // const tenantId = req.headers["x-tenant-id"] as string;
    const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // For testing purposes, replace with actual tenant ID retrieval logic
    const { search, status_expiry } = req.query;
    try {
      const result = await this.service.getSalesInventory(tenantId, search, status_expiry as string, req.query.customerId as string);
      ResponseHandler.ok(result, res, "Sales inventory retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || "Failed to retrieve sales inventory");
    }
  }

  async createSale(req: Request, res: Response): Promise<void> {
    const trx = await knex.transaction();
    // const tenantId = req.headers["x-tenant-id"] as string;
    const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // For testing purposes, replace with actual tenant ID retrieval logic
    const saleData = req.body;
    try {
      const result = await this.service.createSale(trx, tenantId, {
        tenant_id: tenantId,
        invoice_number: generateInvoiceNumber("TRX"),
        customer_id: saleData.customer_id || null,
        subtotal: saleData.subtotal,
        discount: saleData.discount || 0,
        tax: saleData.tax || 0,
        total: saleData.total_amount,
        payment_method: saleData.payment_method,
        sale_date: saleData.sale_date ? new Date(saleData.sale_date) : new Date(),
        created_by: saleData.created_by,
        status: "completed" // default status
      });
      await this.service.addSaleItems(trx, tenantId, result.id, saleData.items);
      let stock_movements = [];
      for(let items of saleData.items) {
        await trx('product_batches').decrement('quantity', items.quantity).where('product_id', items.product_id).andWhere('tenant_id', tenantId);
        await trx('product_stocks').decrement('quantity', items.quantity).where('product_id', items.product_id).andWhere('tenant_id', tenantId);
        stock_movements.push({
          tenant_id: tenantId,
          product_id: items.product_id,
          movement_type: "OUT",
          quantity: items.quantity,
          unit_cost: items.unit_price,
          reference_type: "sales",
          reference_id: result.id,
          batch_number: items.batch_number || null,
          expiry_date: items.expiry_date ? new Date(items.expiry_date) : null,
          notes: `Sale of ${items.quantity} units`,
          created_by: saleData.created_by
        });
      }
      await trx('stock_movements').insert(stock_movements);
      await trx.commit();
      ResponseHandler.ok(result, res, "Sale created successfully");
    } catch (error: any) {
      console.log(error);
      await trx.rollback();
      ResponseHandler.error(error, res, error.message || "Failed to create sale");
    }
  }

  async getSaleById(req: Request, res: Response): Promise<void> {
    // const tenantId = req.headers["x-tenant-id"] as string;
    const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // For testing purposes, replace with actual tenant ID retrieval logic
    const { saleId } = req.params;
    try {
      if (!uuidValidate(saleId)) {
        ResponseHandler.bad(null, res, "Invalid sale ID format");
        return;
      }
      const result = await this.service.getSaleById(tenantId, saleId);
      if (result) {
        ResponseHandler.ok(result, res, "Sale retrieved successfully");
      } else {
        ResponseHandler.notFound(null, res, "Sale not found");
      }
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || "Failed to retrieve sale");
    }
  }

  async getSaleItems(req: Request, res: Response): Promise<void> {
    // const tenantId = req.headers["x-tenant-id"] as string;
    const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // For testing purposes, replace with actual tenant ID retrieval logic
    const { saleId } = req.params;
    try {
      if (!uuidValidate(saleId)) {
        ResponseHandler.bad(null, res, "Invalid sale ID format");
        return;
      }
      const result = await this.service.getSaleItems(tenantId, saleId);
      ResponseHandler.ok(result, res, "Sale items retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(error, res, error.message || "Failed to retrieve sale items");
    }
  }

}
