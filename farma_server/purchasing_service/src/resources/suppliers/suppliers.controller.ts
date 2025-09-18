// supplier.controller.ts
import { Request, Response } from "express";
import { SupplierService } from "./suppliers.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import {
  validate as uuidValidate,
} from "uuid";
export class SupplierController {
  private supplierService: SupplierService;

  constructor() {
    this.supplierService = new SupplierService();
  }

  async create(req: Request, res: Response) {
    try {
      const supplier = await this.supplierService.createSupplier(req.body);
      return ResponseHandler.ok(supplier, res, "Supplier berhasil dibuat");
    } catch (err: any) {
      console.log("Error in create supplier controller: ", err);
      return ResponseHandler.error(err, res);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, ...filters } = req.query;
      const suppliers = await this.supplierService.getSuppliers(Number(page), Number(limit), filters);
      return ResponseHandler.ok(suppliers, res);
    } catch (error: any) {
      console.log("Error in findAll supplier controller: ", error);
      return ResponseHandler.error(error, res, error.message || "Terjadi kesalahan saat mencari supplier");
    }
  }

  async findById(req: Request, res: Response) {
    if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
    const supplier = await this.supplierService.getSupplierById(req.params.id);
    if (!supplier) return ResponseHandler.notFound(null, res, "Supplier not found");
    return ResponseHandler.ok(supplier, res);
  }

  async update(req: Request, res: Response) {
    try {
      if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
      const supplier = await this.supplierService.updateSupplier(req.params.id, req.body);
      return ResponseHandler.ok(supplier, res);
    } catch (error: any) {
      console.log("Error in update supplier controller: ", error);
      return ResponseHandler.error(error, res, error.message || "Terjadi kesalahan saat memperbarui supplier");
    }
  }

  async delete(req: Request, res: Response) {
    try {
      if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
      await this.supplierService.deleteSupplier(req.params.id);
      return ResponseHandler.ok({}, res, "Supplier deleted");
    } catch (error: any) {
      console.log("Error in delete supplier controller: ", error);
      return ResponseHandler.error(error, res, error.message || "Terjadi kesalahan saat menghapus supplier");
    }
  }

  async getProductsBySupplier(req: Request, res: Response) {
    try {
      // const tenantId = req.headers["x-tenant-id"] as string;
      // if (!tenantId) return ResponseHandler.bad(null, res, "Missing X-Tenant-ID header");
      const tenantId = "01991e68-bbf7-735f-8b32-c4d37d879e46"; // Temporary hardcoded tenantId, replace with actual logic
      if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "Invalid UUID format");
      const products = await this.supplierService.getProductsBySupplierId(req.params.id, tenantId);
      if (!products) return ResponseHandler.notFound(null, res, "Supplier not found");
      return ResponseHandler.ok(products, res);
    } catch (error: any) {
      console.log("Error in getProductsBySupplier controller: ", error);
      return ResponseHandler.error(error, res, error.message || "Terjadi kesalahan saat mengambil produk supplier");
    }
  }
}
