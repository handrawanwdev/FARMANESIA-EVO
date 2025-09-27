import { Request, Response } from "express";
import { SalesService } from "./sales.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import knex from "../../database/knex";

import { validate as uuidValidate } from "uuid";

import { generateCode as generateInvoiceNumber } from "../../utils/function";
export class SalesController {
  private service = new SalesService();

  constructor() {}

  // Define controller methods here
  async getSalesInventory(req: Request, res: Response): Promise<void> {
    // const tenantId = req.headers["x-tenant-id"] as string;
    const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // For testing purposes, replace with actual tenant ID retrieval logic
    const { search, status_expiry } = req.query;
    try {
      const result = await this.service.getSalesInventory(
        tenantId,
        search,
        status_expiry as string,
        req.query.customerId as string
      );
      ResponseHandler.ok(result, res, "Sales inventory retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve sales inventory"
      );
    }
  }

  async createSale(req: Request, res: Response): Promise<void> {
    const trx = await knex.transaction();
    const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // Replace with actual tenant ID retrieval logic
    const saleData = req.body;
    const employeeId = "019970dd-f90a-771e-949f-905ea84b3bb6";

    try {
      // Ambil voucher codes dari body, bisa multi
      const voucherCodes: string[] = saleData.voucher_codes || [];

      // Gunakan service.checkoutSale untuk handle promo + voucher
      const result = await this.service.checkoutSale(
        trx,
        tenantId,
        employeeId,
        {
          tenant_id: tenantId,
          customer_id: saleData.customer_id || null,
          payment_method: saleData.payment_method,
          sale_date: saleData.sale_date
            ? new Date(saleData.sale_date)
            : new Date(),
          created_by: saleData.created_by,
          status: "completed",
        },
        saleData.items,
        voucherCodes
      );

      await trx.commit();
      ResponseHandler.ok(
        result,
        res,
        "Sale created successfully with promo & voucher"
      );
    } catch (error: any) {
      console.log(error);
      await trx.rollback();
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to create sale"
      );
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
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve sale"
      );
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
      ResponseHandler.error(
        error,
        res,
        error.message || "Failed to retrieve sale items"
      );
    }
  }
}
