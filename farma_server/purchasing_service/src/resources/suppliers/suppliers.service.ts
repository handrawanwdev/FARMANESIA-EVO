// supplier.service.ts
import { SupplierRepository } from "./suppliers.repository";
import { Supplier } from "./suppliers.interface";

export class SupplierService {
  private supplierRepo: SupplierRepository;

  constructor() {
    this.supplierRepo = new SupplierRepository();
  }

  async createSupplier(data: Partial<Supplier>) {
    return this.supplierRepo.createSupplier(data);
  }

  async getSuppliers(page: number, limit: number, filter: Partial<Supplier> = {}) {
    return this.supplierRepo.getSuppliers(page, limit, filter);
  }

  async getSupplierById(id: string) {
    return this.supplierRepo.getSupplierById(id);
  }

  async updateSupplier(id: string, data: Partial<Supplier>) {
    return this.supplierRepo.updateSupplier(id, data);
  }

  async deleteSupplier(id: string) {
    return this.supplierRepo.deleteSupplier(id);
  }

  async getProductsBySupplierId(supplierId: string, tenantId: string) {
    return this.supplierRepo.getProductsBySupplierId(supplierId, tenantId);
  }
}
