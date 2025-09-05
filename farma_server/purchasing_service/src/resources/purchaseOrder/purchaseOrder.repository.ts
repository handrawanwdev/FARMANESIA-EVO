import knex from "../../database/knex";
import { PurchaseOrder, PurchaseOrderItem } from "./purchaseOrder.interface";

export class PurchaseOrderRepository {
  async create(order: PurchaseOrder) {
    return knex.transaction(async (trx) => {
      const [po] = await trx("purchase_orders").insert({
        tenant_id: order.tenant_id,
        order_number: order.order_number,
        supplier_id: order.supplier_id,
        order_date: order.order_date,
        expected_delivery_date: order.expected_delivery_date,
        total_amount: order.total_amount || 0,
        status: order.status || "draft",
      }).returning("*");
      if (order.items && order.items.length > 0) {
        const items = order.items.map((item) => ({
          ...item,
          purchase_order_id: po.id,
          total_price: item.quantity * item.unit_price,
        }));
        await trx("purchase_order_items").insert(items);
      }

      return po;
    });
  }

  async findAll(page: number = 1, limit: number = 10, search_data: string = "", status?: string) {
    const offset = (page - 1) * limit;

    const query = knex
    .select([
      "purchase_orders.*",
      "suppliers.id as supplier_id",
      "suppliers.name as supplier_name",
      "suppliers.email as supplier_email",
      "purchase_receipts.id as receipt_id",
      "purchase_receipts.invoice_number as invoice_number",
      knex.raw("COUNT(poi.id) as item_count"),
      knex.raw("SUM(poi.total_price) as items_total_price"),
    ])
    .from("purchase_orders");

    query.innerJoin("suppliers", "purchase_orders.supplier_id", "suppliers.id");
    query.innerJoin("purchase_order_items as poi", "purchase_orders.id", "poi.purchase_order_id");
    query.innerJoin("purchase_receipts as pr", "purchase_orders.id", "pr.purchase_order_id");

    if (search_data) {
      query.where((qb) => {
        qb.where("purchase_orders.order_number", "ilike", `%${search_data}%`)
          .orWhere("suppliers.name", "ilike", `%${search_data}%`)
          .orWhere("suppliers.email", "ilike", `%${search_data}%`);
      });
    }

    if (status) {
      query.andWhere("purchase_orders.status", status);
    }

    query.groupBy("purchase_orders.id", "suppliers.id");

    const queryCount = knex
      .count("id as total")
      .from(knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    const total = count ? parseInt(count.total as string, 10) : 0;

    return { total, page, limit, data };
  }

  async findById(id: string) {
    const po = await knex("purchase_orders").where({ id }).first();
    if (!po) return null;
    const items = await knex("purchase_order_items").where({ purchase_order_id: id });
    return { ...po, items };
  }

  async findByOrderNumber(order_number: string) {
    const query = knex
      .select([
        "purchase_orders.*",
        "suppliers.id as supplier_id",
        "suppliers.name as supplier_name",
        "suppliers.email as supplier_email",
        knex.raw("COUNT(poi.id) as item_count"),
        knex.raw("SUM(poi.total_price) as items_total_price"),
      ])
      .from("purchase_orders")
      .innerJoin("suppliers", "purchase_orders.supplier_id", "suppliers.id")
      .innerJoin("purchase_order_items as poi", "purchase_orders.id", "poi.purchase_order_id")
      .where("purchase_orders.order_number", order_number)
      .groupBy("purchase_orders.id", "suppliers.id")
      .first();

    return query; 
  }

  async update(id: string, data: Partial<PurchaseOrder>) {
    return knex.transaction(async (trx) => {
      const [po] = await trx("purchase_orders")
        .where({ id })
        .update({
          ...data,
          total_amount: data.items ? data.items.reduce((acc, i) => acc + i.quantity * i.unit_price, 0) : undefined,
        })
        .returning("*");

      if (data.items) {
        await trx("purchase_order_items").where({ purchase_order_id: id }).del();
        const items = data.items.map((item) => ({
          ...item,
          purchase_order_id: id,
          total_price: item.quantity * item.unit_price,
        }));
        await trx("purchase_order_items").insert(items);
      }

      return po;
    });
  }

  async delete(id: string) {
    return knex("purchase_orders").where({ id }).del();
  }
}
