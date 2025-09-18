import { PurchaseReturnsRepository } from "./purchaseReturns.repository";
import { PurchaseReturns, PurchaseReturnsItem } from "./purchaseReturns.interface";

export class PurchaseReturnsService {
  private repository: PurchaseReturnsRepository;

  constructor() {
    this.repository = new PurchaseReturnsRepository();
  }

  async create(data: PurchaseReturns) {
    return this.repository.create(data);
  }

  async findAll(page: number = 1, limit: number = 10, search?: any) {
    return this.repository.findAll(page, limit, search);
  }

  async findById(id: string) {
    return this.repository.findById(id);
  }

  async update(id: string, data: Partial<PurchaseReturns>) {
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    return this.repository.delete(id);
  }

  // Items
  async addItem(data: PurchaseReturnsItem) {
    return this.repository.addItem(data);
  }

  async multipleAddItems(items: PurchaseReturnsItem[]) {
    return this.repository.multipleAddItems(items);
  }

  async findItemsByReturnId(returnId: string) {
    return this.repository.findItemsByReturnId(returnId);
  }

  async getReturnWithItems(queryParams: any) {
    return this.repository.getReturnWithItems(queryParams);
  }
}
