// controller.ts
import { Request, Response } from "express";
import { VoucherService } from "./voucher.service";

import {
  responseHandler as ResponseHandler,
} from "../../utils/responseHandler";

export class VoucherController {
  private service = new VoucherService();

  async create(req: Request, res: Response) {
    try {
      const tenant_id = req.headers["x-tenant-id"] as string;
      const voucher = await this.service.createVoucher({
        ...req.body,
        tenant_id: tenant_id,
      });
      ResponseHandler.ok(voucher, res, "Voucher created successfully");
    } catch (error: any) {
      console.log(error.message === "Voucher code already exists");
      switch (error.message) {
        case "Voucher code already exists":
          ResponseHandler.duplicated(error, res, error.message);
          break;
        default:
          ResponseHandler.error(error, res, error.message || "Failed to retrieve vouchers");
      }
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const { page, limit } = req.query;
      const vouchers = await this.service.getAllVouchers(Number(page), Number(limit));
      ResponseHandler.ok(vouchers, res, "Vouchers retrieved successfully");
    } catch (error: any) {
      switch (error.message) {
        case "Invalid limit number":
          ResponseHandler.bad(error, res, error.message);
        default:
          ResponseHandler.error(error, res, error.message || "Failed to retrieve vouchers");
      }
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const voucher = await this.service.getVoucherById(req.params.id);
      ResponseHandler.ok(voucher, res, "Voucher retrieved successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to retrieve voucher");
    }
  }

  async update(req: Request, res: Response) {
    try {
      const updated = await this.service.updateVoucher(req.params.id, req.body);
      if (!updated) return ResponseHandler.notFound(null, res, "Voucher not found");
      ResponseHandler.ok(updated, res, "Voucher updated successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to update voucher");
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const deleted = await this.service.deleteVoucher(req.params.id);
      if (!deleted) return ResponseHandler.notFound(null, res, "Voucher not found");
      ResponseHandler.ok(deleted, res, "Voucher deleted successfully");
    } catch (error: any) {
      ResponseHandler.error(error, res, error.message || "Failed to delete voucher");
    }
  }
}
