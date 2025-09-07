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
        tenant_id: receipt.tenant_id,
        product_id: data.product_id,
        racks_id: data.racks_id,
        batch_number: data.batch_number || null,
        expiry_date: data.expiry_date || null,
        quantity: data.quantity,
        unit_cost: data.unit_cost || 0,
      });
      await trx("product_stocks").increment("quantity", data.quantity).where({ tenant_id: receipt.tenant_id, product_id: data.product_id });
      await trx("stock_movements").insert({
        tenant_id: receipt.tenant_id,
        product_id: data.product_id,
        racks_id: data.racks_id,
        movement_type: "IN",
        quantity: data.quantity,
        unit_cost: data.unit_cost || 0,
        reference_type: "PO",
        reference_id: receipt.id,
        batch_number: data.batch_number || null,
        expiry_date: data.expiry_date || null,
        notes: `Added via purchase receipt ${receipt.reference_number}`,
        created_by: receipt.created_by,
      });
      await trx.commit();
      return created;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async multipleAddItems(items: PurchaseReceiptItem[]): Promise<PurchaseReceiptItem[]> {
    const trx = await knex.transaction();
    try {
      let createdItems: PurchaseReceiptItem[] = [];
      for (const item of items) {
        const receipt = await trx("purchase_receipts").where({ id: item.purchase_receipt_id }).first();
        if (!receipt) {
          throw new Error(`Purchase receipt not found for item with product_id ${item.product_id}`);
        }
        const [created] = await trx("purchase_receipt_items").insert(item).returning("*");
        createdItems.push(created);
        await trx("product_batches").insert({
          tenant_id: receipt.tenant_id,
          product_id: item.product_id,
          racks_id: item.racks_id,
          batch_number: item.batch_number || null,
          expiry_date: item.expiry_date || null,
          quantity: item.quantity,
          unit_cost: item.unit_cost || 0,
        });
        await trx("product_stocks").increment("quantity", item.quantity).where({ tenant_id: receipt.tenant_id, product_id: item.product_id });
        await trx("stock_movements").insert({
          tenant_id: receipt.tenant_id,
          product_id: item.product_id,
          racks_id: item.racks_id,
          movement_type: "IN",
          quantity: item.quantity,
          unit_cost: item.unit_cost || 0,
          reference_type: "PO",
          reference_id: receipt.id,
          batch_number: item.batch_number || null,
          expiry_date: item.expiry_date || null,
          notes: `Added via purchase receipt ${receipt.reference_number}`,
          created_by: receipt.created_by,
        });
      }
      await trx.commit();
      return createdItems;
    } catch (error) {
      console.log(error);
      await trx.rollback();
      throw error;
    }
  }

  async findItemsByReceiptId(receiptId: string): Promise<PurchaseReceiptItem[]> {
    return knex("purchase_receipt_items").where({ purchase_receipt_id: receiptId }).select("*");
  }
}
