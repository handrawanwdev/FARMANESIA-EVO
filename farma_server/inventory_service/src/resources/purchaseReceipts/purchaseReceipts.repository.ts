import knex from "../../database/knex";
import { PurchaseReceipt, PurchaseReceiptItem } from "./purchaseReceipts.interface";

export class PurchaseReceiptRepository {

  async create(data: PurchaseReceipt): Promise<PurchaseReceipt> {
    const trx = await knex.transaction();
    try {
      let existingReceipt = await trx("purchase_receipts").where({ reference_number: data.reference_number, tenant_id: data.tenant_id }).first();
      if (existingReceipt) {
        throw new Error("Receipt with this reference number already exists");
      }
      const [created] = await trx("purchase_receipts").insert(data).returning("*");
      await trx.commit();
      return created;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async findAll(): Promise<PurchaseReceipt[]> {
    return knex.from("purchase_receipts").select("*");
  }

  async findById(id: string): Promise<PurchaseReceipt | undefined> {
    return knex.from("purchase_receipts").where({ id }).first();
  }

  async update(id: string, data: Partial<PurchaseReceipt>): Promise<PurchaseReceipt> {
    const [updated] = await knex("purchase_receipts")
      .where({ id })
      .update(data)
      .returning("*");
    return updated;
  }

  async delete(id: string): Promise<void> {
    await knex("purchase_receipts").where({ id }).del();
  }

  // ==== ITEMS ====
  async addItem(data: PurchaseReceiptItem): Promise<PurchaseReceiptItem> {
    const trx = await knex.transaction();
    try {
      const receipt = await trx("purchase_receipts").where({ id: data.purchase_receipt_id }).first();
      if (!receipt) {
        throw new Error("Purchase receipt not found");
      }
      const [created] = await trx("purchase_receipt_items").insert(data).returning("*");
      await trx("product_batches").insert({
        id: knex.raw("gen_random_uuid()"),
        tenant_id: receipt.tenant_id,
        product_id: data.product_id,
        batch_number: data.batch_number || null,
        expiry_date: data.expiry_date || null,
        quantity: data.quantity,
        cost_price: data.unit_cost || 0,
        supplier_id: receipt.supplier_id,
        received_date: receipt.receipt_date,
        status: "active",
      });
      await trx.commit();
      return created;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async findItemsByReceiptId(receiptId: string): Promise<PurchaseReceiptItem[]> {
    return knex("purchase_receipt_items").where({ purchase_receipt_id: receiptId }).select("*");
  }
}
