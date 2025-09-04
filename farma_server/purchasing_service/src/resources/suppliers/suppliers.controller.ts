// supplier.controller.ts
import { Request, Response } from "express";
import { SupplierService } from "./suppliers.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class SupplierController {
  private supplierService: SupplierService;

  constructor() {
    this.supplierService = new SupplierService();
  }

  async create(req: Request, res: Response) {
    try {
      const supplier = await this.supplierService.createSupplier(req.body);
      return ResponseHandler.ok(supplier, res, "Supplier berhasil dibuat");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async findAll(req: Request, res: Response) {
    const suppliers = await this.supplierService.getSuppliers(req.query);
    return ResponseHandler.ok(suppliers, res);
  }

  async findById(req: Request, res: Response) {
    const supplier = await this.supplierService.getSupplierById(req.params.id);
    if (!supplier) return ResponseHandler.notFound(null, res, "Supplier not found");
    return ResponseHandler.ok(supplier, res);
  }

  async update(req: Request, res: Response) {
    const supplier = await this.supplierService.updateSupplier(req.params.id, req.body);
    return ResponseHandler.ok(supplier, res);
  }

  async delete(req: Request, res: Response) {
    await this.supplierService.deleteSupplier(req.params.id);
    return ResponseHandler.ok({}, res, "Supplier deleted");
  }
}
