import knex, { Knex } from "knex";
import { PurchaseReceipt, PurchaseReceiptItem } from "./purchaseReceipts.interface";

export class PurchaseReceiptRepository {
  private table = "purchase_receipts";
  private itemTable = "purchase_receipt_items";

  async create(data: PurchaseReceipt): Promise<PurchaseReceipt> {
    const [created] = await knex(this.table).insert(data).returning("*");
    return created;
  }

  async findAll(): Promise<PurchaseReceipt[]> {
    return knex(this.table).select("*").orderBy("created_at", "desc");
  }

  async findById(id: string): Promise<PurchaseReceipt | undefined> {
    return knex(this.table).where({ id }).first();
  }

  async update(id: string, data: Partial<PurchaseReceipt>): Promise<PurchaseReceipt> {
    const [updated] = await knex(this.table)
      .where({ id })
      .update(data)
      .returning("*");
    return updated;
  }

  async delete(id: string): Promise<void> {
    await knex(this.table).where({ id }).del();
  }

  // ==== ITEMS ====
  async addItem(data: PurchaseReceiptItem): Promise<PurchaseReceiptItem> {
    const [created] = await knex(this.itemTable).insert(data).returning("*");
    return created;
  }

  async findItemsByReceiptId(receiptId: string): Promise<PurchaseReceiptItem[]> {
    return knex(this.itemTable).where({ purchase_receipt_id: receiptId }).select("*");
  }
}
