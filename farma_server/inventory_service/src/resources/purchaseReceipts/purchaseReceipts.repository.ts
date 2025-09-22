import knex from "../../database/knex";
import { PurchaseReceipt, PurchaseReceiptItem } from "./purchaseReceipts.interface";

import {
  validate as uuidValidate
} from "uuid";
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

  async findAll(page: number = 1, limit: number = 10, search?: any): Promise<{ data: PurchaseReceipt[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex.select([
      "purchase_receipts.*",
      "suppliers.id as supplier_id",
      "suppliers.name as supplier_name",
      knex.raw("COUNT(purchase_receipt_items.id) as item_count"),
      knex.raw("COALESCE(SUM(purchase_receipt_items.quantity), 0) as total_items"),
      knex.raw("COALESCE(SUM(purchase_receipt_items.quantity * purchase_receipt_items.unit_cost), 0) as total_cost"),
      "tenants.id as tenant_id",
      "tenants.name as tenant_name"
    ]).from("purchase_receipts");
    query.innerJoin("suppliers", "purchase_receipts.supplier_id", "suppliers.id");
    query.innerJoin("tenants", "purchase_receipts.tenant_id", "tenants.id");
    query.leftJoin("purchase_receipt_items", "purchase_receipts.id", "purchase_receipt_items.purchase_receipt_id");
    query.orderBy("purchase_receipts.created_at", "desc");

    query.groupBy("purchase_receipts.id", "suppliers.id", "tenants.id");

    if (search) {
      if (search.reference_number) {
        query.where("purchase_receipts.reference_number", "like", `%${search.reference_number}%`);
      }
      if (search.supplier_id) {
        query.where("purchase_receipts.supplier_id", search.supplier_id);
      }
      if(search.date_type == "CURRENT_MONTH") {
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const endOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0);
        query.whereBetween("purchase_receipts.receipt_date", [startOfMonth, endOfMonth]);
      } else if(search.date_type == "LAST_MONTH") {
        const startOfLastMonth = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
        const endOfLastMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 0);
        query.whereBetween("purchase_receipts.receipt_date", [startOfLastMonth, endOfLastMonth]);
      } else if(search.date_type == "CURRENT_YEAR") {
        const startOfYear = new Date(new Date().getFullYear(), 0, 1);
        const endOfYear = new Date(new Date().getFullYear(), 11, 31);
        query.whereBetween("purchase_receipts.receipt_date", [startOfYear, endOfYear]);
      } else if(search.date_type == "LAST_YEAR") {
        const startOfLastYear = new Date(new Date().getFullYear() - 1, 0, 1);
        const endOfLastYear = new Date(new Date().getFullYear() - 1, 11, 31);
        query.whereBetween("purchase_receipts.receipt_date", [startOfLastYear, endOfLastYear]);
      } else if(search.date_type == "TODAY") {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        query.whereBetween("purchase_receipts.receipt_date", [startOfToday, endOfToday]);
      } else if(search.date_type == "YESTERDAY") {
        const startOfYesterday = new Date();
        startOfYesterday.setDate(startOfYesterday.getDate() - 1);
        startOfYesterday.setHours(0, 0, 0, 0);
        const endOfYesterday = new Date();
        endOfYesterday.setDate(endOfYesterday.getDate() - 1);
        endOfYesterday.setHours(23, 59, 59, 999);
        query.whereBetween("purchase_receipts.receipt_date", [startOfYesterday, endOfYesterday]);
      } else if(search.date_type == "LAST_7_DAYS") {
        const startOfLast7Days = new Date();
        startOfLast7Days.setDate(startOfLast7Days.getDate() - 7);
        startOfLast7Days.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        query.whereBetween("purchase_receipts.receipt_date", [startOfLast7Days, endOfToday]);
      } else {
        // Custom date range
        if (search.start_date && search.end_date) {
          query.whereBetween("purchase_receipts.receipt_date", [search.start_date, search.end_date]);
        } else if (search.start_date) {
          query.where("purchase_receipts.receipt_date", ">=", search.start_date);
        } else if (search.end_date) {
          query.where("purchase_receipts.receipt_date", "<=", search.end_date);
        }
      }
      if (search.created_by) {
        query.where("purchase_receipts.created_by", search.created_by);
      }
      if (search.tenant_id) {
        query.where("purchase_receipts.tenant_id", search.tenant_id);
      }
      if(search.status) {
        query.where("purchase_receipts.status", search.status);
      }
    }

    const queryCount = knex
      .count("* as total")
      .from(knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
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
        batch_number: data.batch_number || null,
        expiry_date: data.expiry_date || null,
        quantity: data.quantity,
        unit_cost: data.unit_cost || 0,
      });
      let stock = await trx("product_stocks").where({ tenant_id: receipt.tenant_id, product_id: data.product_id }).first();
      if (!stock) {
        // If stock record doesn't exist, create it
        await trx("product_stocks").insert({
          tenant_id: receipt.tenant_id,
          product_id: data.product_id,
          quantity: 0,
        });
      }
      await trx("product_stocks").increment("quantity", +data.quantity).where({ tenant_id: receipt.tenant_id, product_id: data.product_id });
      await trx("stock_movements").insert({
        tenant_id: receipt.tenant_id,
        product_id: data.product_id,
        movement_type: "IN",
        quantity: data.quantity,
        unit_cost: data.unit_cost || 0,
        reference_type: "purchase_receipts",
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
          batch_number: item.batch_number || null,
          expiry_date: item.expiry_date || null,
          quantity: item.quantity,
          unit_cost: item.unit_cost || 0,
        });
        let stock = await trx("product_stocks").where({ tenant_id: receipt.tenant_id, product_id: item.product_id }).first();
        if (!stock) {
          // If stock record doesn't exist, create it
          await trx("product_stocks").insert({
            tenant_id: receipt.tenant_id,
            product_id: item.product_id,
            quantity: 0,
          });
        }
        await trx("product_stocks").increment("quantity", item.quantity).where({ tenant_id: receipt.tenant_id, product_id: item.product_id });
        await trx("stock_movements").insert({
          tenant_id: receipt.tenant_id,
          product_id: item.product_id,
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

  async getReceiptsWithItems(queryParam?: any) {
    let query = knex.from('purchase_receipts as pr')
    .select(
      'pr.*',
      knex.raw(
        "COALESCE(json_agg(pri.*) FILTER (WHERE pri.id IS NOT NULL), '[]') as items"
      )
    )
    .leftJoin('purchase_receipt_items as pri', 'pri.purchase_receipt_id', 'pr.id')
    .groupBy('pr.id');

    if (queryParam?.id) {
      if (!uuidValidate(queryParam.id)) {
        throw new Error("Invalid UUID format for id");
      }
      query.where('pr.id', queryParam.id);
    }
    if (queryParam?.reference_number) {
      query.where('pr.reference_number', queryParam.reference_number);
    }
    
    if (queryParam?.tenant_id) {
      query.where('pr.tenant_id', queryParam.tenant_id);
    }

    if(queryParam?.invoice_number) {
      query.where('pr.invoice_number', queryParam.invoice_number);
    }

    if(queryParam.hasOwnProperty("is_fetch") && queryParam?.is_fetch == 'one') {
      query.first();
    }

    return query;
  }
}
