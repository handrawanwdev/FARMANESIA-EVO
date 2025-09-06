import { PurchaseOrderRepository } from "./purchaseOrder.repository";
import { PurchaseOrder, PurchaseOrderApproval } from "./purchaseOrder.interface";

export class PurchaseOrderService {
  private repo = new PurchaseOrderRepository();

  async create(order: PurchaseOrder) {
    return this.repo.create(order);
  }

  async findAll(page?: number, limit?: number) {
    return this.repo.findAll(page, limit);
  }

  async findByOrderNumber(order_number: string) {
    return this.repo.findByOrderNumber(order_number);
  }

  async approve(id: string, approval: PurchaseOrderApproval) {
    return this.repo.approve(id, {
      approved_by: approval.approved_by,
      approval_date: new Date(),
      notes: approval.notes,
    });
  }

  async findApprovals(purchase_order_id: string) {
    return this.repo.findApprovals(purchase_order_id);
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
