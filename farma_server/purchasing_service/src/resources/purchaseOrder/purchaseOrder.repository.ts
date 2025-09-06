import knex from "../../database/knex";
import { PurchaseOrder, PurchaseOrderItem, PurchaseOrderApproval } from "./purchaseOrder.interface";

export class PurchaseOrderRepository {
  async create(order: PurchaseOrder) {
    return knex.transaction(async (trx) => {
      let existingOrder = await trx("purchase_orders")
        .where({ order_number: order.order_number, tenant_id: order.tenant_id })
        .first();
      if (existingOrder) {
        throw new Error("Order number already exists");
      }else{
        const [po] = await trx("purchase_orders").insert({
          tenant_id: order.tenant_id,
          order_number: order.order_number,
          supplier_id: order.supplier_id,
          order_date: order.order_date,
          expected_date: order.expected_date,
          status: "pending",
          payment_status: order.payment_status || "unpaid",
          return_status: order.return_status || "none",
          notes: order.notes,
          created_by: order.created_by,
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
      }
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
      knex.raw("COUNT(poi.id) as item_count"),
      knex.raw("SUM(poi.total_price) as items_total_price"),
      // knex.raw(`
      //   JSON_AGG(JSON_BUILD_OBJECT(
      //     'id', poi.id,
      //     'product_id', p.id,
      //     'product_name', p.name,
      //     'quantity', poi.quantity,
      //     'unit_price', poi.unit_price,
      //     'total_price', poi.total_price
      //   )
      // ) FILTER (WHERE poi.id IS NOT NULL) AS items
      // `)
    ])
    .from("purchase_orders");

    query.innerJoin("suppliers", "purchase_orders.supplier_id", "suppliers.id");
    query.innerJoin("purchase_order_items as poi", "purchase_orders.id", "poi.purchase_order_id");
    query.innerJoin("products as p", "poi.product_id", "p.id");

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
    return po;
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
        knex.raw(`
          JSON_AGG(JSON_BUILD_OBJECT(
            'id', poi.id,
            'product_id', p.id,
            'product_name', p.name,
            'quantity', poi.quantity,
            'unit_price', poi.unit_price,
            'total_price', poi.total_price
          )
        ) FILTER (WHERE poi.id IS NOT NULL) AS items`),
      ])
      .from("purchase_orders")
      .innerJoin("suppliers", "purchase_orders.supplier_id", "suppliers.id")
      .innerJoin("purchase_order_items as poi", "purchase_orders.id", "poi.purchase_order_id")
      .innerJoin("products as p", "poi.product_id", "p.id")
      .where("purchase_orders.order_number", order_number)
      .groupBy("purchase_orders.id", "suppliers.id")
      .first();

    return query; 
  }

  async approve(id: string, approval: PurchaseOrderApproval) {
    return knex.transaction(async (trx) => {
      const [po] = await trx("purchase_orders")
        .where({ id })
        .update({
          status: "approved",
          approved_by: approval.approved_by,
          approval_date: approval.approval_date,
          approval_notes: approval.notes,
        })
        .returning("*");

      return po;
    });
  }

  async findApprovals(purchase_order_id: string) {
    return knex("purchase_orders")
      .select([
        "approved_by",
        "approval_date",
        "approval_notes",
        "updated_at",
      ])
      .where({ id: purchase_order_id })
      .whereNotNull("approved_by");
  }

  async update(id: string, data: Partial<PurchaseOrder>) {
    return knex.transaction(async (trx) => {
      const [po] = await trx("purchase_orders")
        .where({ id })
        .update({
          supplier_id: data.supplier_id,
          order_date: data.order_date,
          expected_date: data.expected_date,
          status: data.status,
          notes: data.notes,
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
