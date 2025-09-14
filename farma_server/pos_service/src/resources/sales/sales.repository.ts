import knex from "../../database/knex";
import { Sales, SaleItems } from "./sales.interface";

import { Knex } from "knex";

import { uuidv7 } from "uuidv7";
export class SalesRepository {
  constructor() {}

  // Define controller methods here
  async getSalesInventory(
    tenantId: string,
    search?: any,
    status_expiry?: string
  ): Promise<Sales[]> {
    const query = knex
      .select(
        "p.id as product_id",
        "p.name as product_name",
        "si.batch_number",
        "si.expiry_date",
        "pb.unit_cost",
        "ps.available_stock",
        "ps.reserved_stock",
        "ps.total_stock",
        knex.raw("(si.expiry_date - CURRENT_DATE) AS age_days"),
        knex.raw(
          `CASE WHEN (si.expiry_date - CURRENT_DATE) <= 0 THEN 'expiry' WHEN (si.expiry_date - CURRENT_DATE) <= 30 THEN 'danger' WHEN (si.expiry_date - CURRENT_DATE) <= 90 THEN 'warning' ELSE 'safe' END AS status_expiry`
        ),
        knex.raw("AGE(si.expiry_date, CURRENT_DATE) AS age_interval"),
        knex.raw("ps.available_stock * si.unit_cost as nilai")
      )
      .from("stocktake_items as si")
      .innerJoin("stocktakes as st", "si.stocktake_id", "st.id")
      .innerJoin("products as p", "si.product_id", "p.id")
      .innerJoin("product_categories as pc", "p.category_id", "pc.id")
      .innerJoin("stock_adjustments as sa", function () {
        this.on("sa.product_id", "p.id");
        this.on("sa.tenant_id", "st.tenant_id");
      })
      .innerJoin("product_stocks as ps", function () {
        this.on("ps.product_id", "p.id");
        this.on("ps.tenant_id", "st.tenant_id");
      })
      .innerJoin("product_batches as pb", function () {
        this.on("pb.product_id", "p.id");
        this.on("pb.batch_number", "si.batch_number");
        this.on("pb.tenant_id", "st.tenant_id");
      })
      .where("st.status", "approved");

    query.where("st.tenant_id", tenantId);

    if (status_expiry) {
      query.andWhere(
        knex.raw(
          `CASE WHEN (si.expiry_date - CURRENT_DATE) <= 0 THEN 'expiry' WHEN (si.expiry_date - CURRENT_DATE) <= 30 THEN 'danger' WHEN (si.expiry_date - CURRENT_DATE) <= 90 THEN 'warning' ELSE 'safe' END = ?`,
          [status_expiry]
        )
      );
    }

    if (search) {
      query.andWhere(function () {
        this.where("p.name", "ilike", `%${search}%`)
          .orWhere("si.batch_number", "ilike", `%${search}%`)
          .orWhere("pc.name", "ilike", `%${search}%`);
      });
    }

    return query;
  }

  async createSale(
    trx: Knex.Transaction,
    tenantId: string,
    saleData: Partial<Sales>
  ): Promise<Sales> {
    let id = uuidv7();
    const [newSale] = await trx("sales")
      .insert({ ...saleData, id, tenant_id: tenantId })
      .returning("*");
    let getShiftActive = await trx("shifts")
      .where({ tenant_id: tenantId, close_time: null })
      .first();
    if (!getShiftActive) throw new Error("No active shift found");
    await trx("shift_sales").insert({
      id: uuidv7(),
      shift_id: getShiftActive.id,
      sale_id: id,
      tenant_id: tenantId,
    });
    return newSale;
  }

  async addSaleItems(
    trx: Knex.Transaction,
    tenantId: string,
    saleId: string,
    items: Partial<SaleItems>[]
  ): Promise<SaleItems[]> {
    const itemsToInsert = items.map((item) => ({
      ...item,
      sale_id: saleId,
    }));
    const newItems = await trx("sale_items")
      .insert(itemsToInsert)
      .returning("*");
    return newItems;
  }

  async getSaleById(tenantId: string, saleId: string): Promise<Sales | null> {
    const sale = await knex("sales")
      .where({ id: saleId, tenant_id: tenantId })
      .first();
    return sale || null;
  }

  async getSaleItems(tenantId: string, saleId: string): Promise<SaleItems[]> {
    const items = await knex("sale_items").where({
      sale_id: saleId,
      tenant_id: tenantId,
    });
    return items;
  }
}
