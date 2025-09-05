import { PurchaseOrderRepository } from "./purchaseOrder.repository";
import { PurchaseOrder } from "./purchaseOrder.interface";

export class PurchaseOrderService {
  private repo = new PurchaseOrderRepository();

  async create(order: PurchaseOrder) {
    return this.repo.create(order);
  }

  async findAll(page?: number, limit?: number) {
    return this.repo.findAll(page, limit);
  }

  async findById(id: string) {
    return this.repo.findById(id);
  }

  async update(id: string, order: Partial<PurchaseOrder>) {
    return this.repo.update(id, order);
  }

  async delete(id: string) {
    return this.repo.delete(id);
  }
}
