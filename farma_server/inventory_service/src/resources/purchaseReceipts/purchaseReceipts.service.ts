import { PurchaseReceiptRepository } from "./purchaseReceipts.repository";
import { PurchaseReceipt, PurchaseReceiptItem } from "./purchaseReceipts.interface";

export class PurchaseReceiptService {
  private repository: PurchaseReceiptRepository;

  constructor() {
    this.repository = new PurchaseReceiptRepository();
  }

  async create(data: PurchaseReceipt) {
    return this.repository.create(data);
  }

  async findAll() {
    return this.repository.findAll();
  }

  async findById(id: string) {
    return this.repository.findById(id);
  }

  async update(id: string, data: Partial<PurchaseReceipt>) {
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    return this.repository.delete(id);
  }

  // Items
  async addItem(data: PurchaseReceiptItem) {
    return this.repository.addItem(data);
  }

  async multipleAddItems(items: PurchaseReceiptItem[]) {
    return this.repository.multipleAddItems(items);
  }

  async findItemsByReceiptId(receiptId: string) {
    return this.repository.findItemsByReceiptId(receiptId);
  }
}
