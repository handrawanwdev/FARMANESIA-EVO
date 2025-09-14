import knex from "../../database/knex";
import { PurchaseReport } from "./purchaseReport.interface";

export class PurchaseReportRepository {
  constructor() {}

  // Define controller methods here
  async purchaseShippingReport(filter?: any) {
    const result = knex
      .select([
        knex.raw("SUM(pss.value_in_order) as total_po"),
        knex.raw("COUNT(pss.order_number) as count_po"),
        knex.raw("JSON_AGG(pss.*) as purchase_order"),
      ])
      .from((subQuery: any) => {
        subQuery
          .select(
            "po.order_number",
            "po.status",
            knex.raw("SUM(poi.unit_price * poi.quantity) as value_in_order"),
            knex.raw("COUNT(poi.product_id) as total_products")
          )
          .from("purchase_orders as po")
          .leftJoin(
            "purchase_order_items as poi",
            "po.id",
            "poi.purchase_order_id"
          );

        if (filter?.status) {
          subQuery.where("po.status", filter.status);
        }

        subQuery.groupBy("po.order_number", "po.status");

        subQuery.as("pss");
      });

    return result;
  }

  async purchasePeriodReport(filter?: any) {
    let query = knex
      .with("summary", (qb) => {
        qb.select(
          knex.raw(`
        SUM(poi.total_price) FILTER (
          WHERE DATE_TRUNC('month', po.order_date) = DATE_TRUNC('month', NOW())
        ) AS monthly_total
      `),
          knex.raw(`
        SUM(poi.total_price) FILTER (
          WHERE DATE_TRUNC('month', po.order_date) = DATE_TRUNC('month', NOW() - INTERVAL '1 month')
        ) AS monthly_prev
      `),
          knex.raw(`
        SUM(poi.total_price) FILTER (
          WHERE DATE_TRUNC('week', po.order_date) = DATE_TRUNC('week', NOW())
        ) AS weekly_total
      `),
          knex.raw(`
        SUM(poi.total_price) FILTER (
          WHERE DATE_TRUNC('week', po.order_date) = DATE_TRUNC('week', NOW() - INTERVAL '1 week')
        ) AS weekly_prev
      `),
          knex.raw(`
        SUM(poi.total_price) FILTER (
          WHERE DATE(po.order_date) = NOW()
        ) AS daily_total
      `),
          knex.raw(`
        SUM(poi.total_price) FILTER (
          WHERE DATE(po.order_date) = NOW() - INTERVAL '1 day'
        ) AS daily_prev
      `)
        )
          .from("purchase_orders as po")
          .join(
            "purchase_order_items as poi",
            "po.id",
            "poi.purchase_order_id"
          );
      })
      .select(
        knex.raw("COALESCE(monthly_total, 0) as monthly_total"),
        knex.raw("COALESCE(weekly_total, 0) as weekly_total"),
        knex.raw("COALESCE(daily_total, 0) as daily_total"),
        knex.raw(`
          COALESCE((CASE 
            WHEN monthly_prev > 0 
            THEN ROUND(((monthly_total - monthly_prev) / monthly_prev) * 100, 1)
            ELSE NULL
          END), 0) AS monthly_growth_percent
        `)
      )
      .from("summary");

    return query.first();
  }

  async getLowStockSummary(filter?: any) {
    const query = knex
      .with("summary", (qb) => {
        qb.select(
          "p.id",
          "p.name",
          "ps.total_stock",
          "p.min_stock",
          "p.buffer_stock",
          knex.raw(`
        CASE
          WHEN ps.total_stock <= p.min_stock THEN 'Kritis'
          WHEN ps.total_stock <= p.min_stock + p.buffer_stock THEN 'Peringatan'
          ELSE 'Aman'
        END AS status_stok
      `)
        )
          .from("products as p")
          .leftJoin("product_stocks as ps", "p.id", "ps.product_id")
          .where("p.is_active", true)
          .andWhereRaw("ps.total_stock <= p.min_stock + p.buffer_stock");
      })
      .select(
        knex.raw(
          `COUNT(*) FILTER (WHERE summary.status_stok = 'Kritis') AS danger_count`
        ),
        knex.raw(
          `COUNT(*) FILTER (WHERE summary.status_stok = 'Peringatan') AS warning_count`
        ),
        knex.raw(`(
    SELECT JSON_AGG(sub)
    FROM (
      SELECT * FROM summary LIMIT 5
    ) AS sub
  ) AS items`)
      )
      .from("summary");

    return query.first();
  }
}
