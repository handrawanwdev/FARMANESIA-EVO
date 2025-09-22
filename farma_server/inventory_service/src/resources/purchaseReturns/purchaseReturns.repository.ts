import knex from "../../database/knex";
import {
  PurchaseReturns,
  PurchaseReturnsItem,
} from "./purchaseReturns.interface";

export class PurchaseReturnsRepository {
  async create(data: PurchaseReturns): Promise<PurchaseReturns> {
    const trx = await knex.transaction();
    try {
      let existingReceipt = await trx("purchase_returns")
        .where({
          reference_number: data.reference_number,
          tenant_id: data.tenant_id,
        })
        .first();
      if (existingReceipt) {
        throw new Error("Receipt with this reference number already exists");
      }
      const [created] = await trx("purchase_returns")
        .insert(data)
        .returning("*");
      await trx.commit();
      return created;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: any
  ): Promise<{
    data: PurchaseReturns[];
    total: number;
    page: number;
    limit: number;
  }> {
    const offset = (page - 1) * limit;
    const query = knex
      .select([
        "purchase_returns.*",
        "suppliers.id as supplier_id",
        "suppliers.name as supplier_name",
        knex.raw("COUNT(purchase_return_items.id) as item_count"),
        knex.raw(
          "COALESCE(SUM(purchase_return_items.quantity), 0) as total_items"
        ),
        knex.raw(
          "COALESCE(SUM(purchase_return_items.quantity * purchase_return_items.unit_cost), 0) as total_cost"
        ),
        "tenants.id as tenant_id",
        "tenants.name as tenant_name",
      ])
      .from("purchase_returns");
    query.innerJoin(
      "suppliers",
      "purchase_returns.supplier_id",
      "suppliers.id"
    );
    query.innerJoin("tenants", "purchase_returns.tenant_id", "tenants.id");
    query.leftJoin(
      "purchase_return_items",
      "purchase_returns.id",
      "purchase_return_items.purchase_return_id"
    );
    query.orderBy("purchase_returns.created_at", "desc");

    query.groupBy("purchase_returns.id", "suppliers.id", "tenants.id");

    if (search) {
      if (search.reference_number) {
        query.where(
          "purchase_returns.reference_number",
          "like",
          `%${search.reference_number}%`
        );
      }
      if (search.supplier_id) {
        query.where("purchase_returns.supplier_id", search.supplier_id);
      }
      if (search.date_type == "CURRENT_MONTH") {
        const startOfMonth = new Date(
          new Date().getFullYear(),
          new Date().getMonth(),
          1
        );
        const endOfMonth = new Date(
          new Date().getFullYear(),
          new Date().getMonth() + 1,
          0
        );
        query.whereBetween("purchase_returns.return_date", [
          startOfMonth,
          endOfMonth,
        ]);
      } else if (search.date_type == "LAST_MONTH") {
        const startOfLastMonth = new Date(
          new Date().getFullYear(),
          new Date().getMonth() - 1,
          1
        );
        const endOfLastMonth = new Date(
          new Date().getFullYear(),
          new Date().getMonth(),
          0
        );
        query.whereBetween("purchase_returns.return_date", [
          startOfLastMonth,
          endOfLastMonth,
        ]);
      } else if (search.date_type == "CURRENT_YEAR") {
        const startOfYear = new Date(new Date().getFullYear(), 0, 1);
        const endOfYear = new Date(new Date().getFullYear(), 11, 31);
        query.whereBetween("purchase_returns.return_date", [
          startOfYear,
          endOfYear,
        ]);
      } else if (search.date_type == "LAST_YEAR") {
        const startOfLastYear = new Date(new Date().getFullYear() - 1, 0, 1);
        const endOfLastYear = new Date(new Date().getFullYear() - 1, 11, 31);
        query.whereBetween("purchase_returns.return_date", [
          startOfLastYear,
          endOfLastYear,
        ]);
      } else if (search.date_type == "TODAY") {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        query.whereBetween("purchase_returns.return_date", [
          startOfToday,
          endOfToday,
        ]);
      } else if (search.date_type == "YESTERDAY") {
        const startOfYesterday = new Date();
        startOfYesterday.setDate(startOfYesterday.getDate() - 1);
        startOfYesterday.setHours(0, 0, 0, 0);
        const endOfYesterday = new Date();
        endOfYesterday.setDate(endOfYesterday.getDate() - 1);
        endOfYesterday.setHours(23, 59, 59, 999);
        query.whereBetween("purchase_returns.return_date", [
          startOfYesterday,
          endOfYesterday,
        ]);
      } else if (search.date_type == "LAST_7_DAYS") {
        const startOfLast7Days = new Date();
        startOfLast7Days.setDate(startOfLast7Days.getDate() - 7);
        startOfLast7Days.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        query.whereBetween("purchase_returns.return_date", [
          startOfLast7Days,
          endOfToday,
        ]);
      } else {
        // Custom date range
        if (search.start_date && search.end_date) {
          query.whereBetween("purchase_returns.return_date", [
            search.start_date,
            search.end_date,
          ]);
        } else if (search.start_date) {
          query.where("purchase_returns.return_date", ">=", search.start_date);
        } else if (search.end_date) {
          query.where("purchase_returns.return_date", "<=", search.end_date);
        }
      }
      if (search.created_by) {
        query.where("purchase_returns.created_by", search.created_by);
      }
      if (search.tenant_id) {
        query.where("purchase_returns.tenant_id", search.tenant_id);
      }
      if (search.status) {
        query.where("purchase_returns.status", search.status);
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

  async findById(id: string): Promise<PurchaseReturns | undefined> {
    return knex.from("purchase_returns").where({ id }).first();
  }

  async update(
    id: string,
    data: Partial<PurchaseReturns>
  ): Promise<PurchaseReturns> {
    const [updated] = await knex("purchase_returns")
      .where({ id })
      .update(data)
      .returning("*");
    return updated;
  }

  async delete(id: string): Promise<void> {
    await knex("purchase_returns").where({ id }).del();
  }

  // ==== ITEMS ====
  async addItem(data: PurchaseReturnsItem): Promise<PurchaseReturnsItem> {
    const trx = await knex.transaction();
    try {
      const returns = await trx("purchase_returns")
        .where({ id: data.purchase_return_id })
        .first();
      if (!returns) {
        throw new Error("Purchase return not found");
      }
      const [created] = await trx("purchase_return_items")
        .insert(data)
        .returning("*");
      // When adding a purchase return item,
      // we need to reduce the stock from product_batches and product_stocks
      let existingBatch = await trx("product_batches")
        .where({
          tenant_id: returns.tenant_id,
          product_id: data.product_id,
          batch_number: data.batch_number,
        })
        .first();
      if (!existingBatch) {
        throw new Error(
          `Product batch not found for product_id ${data.product_id} with batch_number ${data.batch_number}`
        );
      }
      if (existingBatch.quantity < data.quantity) {
        throw new Error(
          `Insufficient stock in batch ${data.batch_number} for product_id ${data.product_id}`
        );
      }
      await trx("product_batches")
        .decrement("quantity", data.quantity)
        .where({
          tenant_id: returns.tenant_id,
          product_id: data.product_id,
          batch_number: data.batch_number,
        });
      // product return will reduce the stock
      let stock = await trx("product_stocks")
        .where({ tenant_id: returns.tenant_id, product_id: data.product_id })
        .first();
      if (!stock || stock.quantity < data.quantity) {
        throw new Error(
          `Insufficient overall stock for product_id ${data.product_id}`
        );
      }
      await trx("product_stocks")
        .decrement("quantity", data.quantity)
        .increment("reserved_stock", data.quantity) // Increase reserved stock
        .where({ tenant_id: returns.tenant_id, product_id: data.product_id });
      // Instead of adding stock movement with IN type, we add with OUT type for return
      await trx("stock_movements").insert({
        tenant_id: returns.tenant_id,
        product_id: data.product_id,
        movement_type: "OUT",
        quantity: data.quantity,
        unit_cost: data.unit_cost || 0,
        reference_type: "purchase_returns",
        reference_id: returns.id,
        batch_number: data.batch_number || null,
        notes: `Removed via purchase return ${returns.reference_number}`,
        created_by: returns.created_by,
      });
      await trx.commit();
      return created;
    } catch (error) {
      console.log(error);
      await trx.rollback();
      throw error;
    }
  }

  async multipleAddItems(
    items: PurchaseReturnsItem[]
  ): Promise<PurchaseReturnsItem[]> {
    const trx = await knex.transaction();
    try {
      let createdItems: PurchaseReturnsItem[] = [];
      for (const item of items) {
        const returns = await trx("purchase_returns")
          .where({ id: item.purchase_return_id })
          .first();
        if (!returns) {
          throw new Error(
            `Purchase return not found for item with product_id ${item.product_id}`
          );
        }
        const [created] = await trx("purchase_return_items")
          .insert(item)
          .returning("*");
        createdItems.push(created);
        // When adding a purchase return item,
        // we need to reduce the stock from product_batches and product_stocks
        let existingBatch = await trx("product_batches")
          .where({
            tenant_id: returns.tenant_id,
            product_id: item.product_id,
            batch_number: item.batch_number,
          })
          .first();
        if (!existingBatch) {
          throw new Error(
            `Product batch not found for product_id ${item.product_id} with batch_number ${item.batch_number}`
          );
        }
        if (existingBatch.quantity < item.quantity) {
          throw new Error(
            `Insufficient stock in batch ${item.batch_number} for product_id ${item.product_id}`
          );
        }
        await trx("product_batches")
          .decrement("quantity", item.quantity)
          .where({
            tenant_id: returns.tenant_id,
            product_id: item.product_id,
            batch_number: item.batch_number,
          });
        // product return will reduce the stock
        let stock = await trx("product_stocks")
          .where({ tenant_id: returns.tenant_id, product_id: item.product_id })
          .first();
        if (!stock || stock.quantity < item.quantity) {
          throw new Error(
            `Insufficient overall stock for product_id ${item.product_id}`
          );
        }
        await trx("product_stocks")
          .decrement("quantity", item.quantity)
          .where({ tenant_id: returns.tenant_id, product_id: item.product_id });
        // Instead of adding stock movement with IN type, we add with OUT type for return
        await trx("stock_movements").insert({
          tenant_id: returns.tenant_id,
          product_id: item.product_id,
          movement_type: "OUT",
          quantity: item.quantity,
          unit_cost: item.unit_cost || 0,
          reference_type: "purchase_return",
          reference_id: returns.id,
          batch_number: item.batch_number || null,
          notes: `Removed via purchase return ${returns.reference_number}`,
          created_by: returns.created_by,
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

  async findItemsByReturnId(returnId: string): Promise<PurchaseReturnsItem[]> {
    return knex("purchase_return_items")
      .where({ purchase_return_id: returnId })
      .select("*");
  }

  async getReturnWithItems(queryParams: any) {
    const query = knex('purchase_returns as pr')
    .leftJoin('purchase_return_items as pri', 'pri.purchase_return_id', 'pr.id')
    .select(
      'pr.*',
      knex.raw(
        "COALESCE(json_agg(pri.*) FILTER (WHERE pri.id IS NOT NULL), '[]') as items"
      )
    )
    .groupBy('pr.id');
    
    if (queryParams?.id) {
      query.where('pr.id', queryParams.id);
    }
    if (queryParams?.reference_number) {
      query.where('pr.reference_number', queryParams.reference_number);
    }
    if(queryParams?.invoice_number) {
      query.where('pr.invoice_number', queryParams.invoice_number);
    }
    if (queryParams?.tenant_id) {
      query.where('pr.tenant_id', queryParams.tenant_id);
    }
    if (queryParams?.supplier_id) {
      query.where('pr.supplier_id', queryParams.supplier_id);
    }
    if (queryParams?.status) {
      query.where('pr.status', queryParams.status);
    }

    if(queryParams.hasOwnProperty("is_fetch") && queryParams?.is_fetch == 'one') {
      query.first();
    }

    return query;
  }
}
