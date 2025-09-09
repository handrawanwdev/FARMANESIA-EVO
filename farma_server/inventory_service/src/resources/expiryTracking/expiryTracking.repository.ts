import knex from "../../database/knex";
import { ExpiryTracking } from "./expiryTracking.interface";

export class ExpiryTrackingRepository {
  constructor() {}
  
  // Define controller methods here
  async getSummaryExpiryTracking(tenantId: string): Promise<ExpiryTracking[]> {
    const baseQuery = knex
      .select([
        "products.id as product_id",
        "products.name as product_name",
        "products.sku",
        "pb.batch_number",
        "pb.expiry_date",
        "ps.available_stock",
        knex.raw("ps.available_stock * pb.unit_cost as nilai"),
        knex.raw("(expiry_date - CURRENT_DATE) AS days"),
        knex.raw(
          `CASE WHEN (expiry_date - CURRENT_DATE) <= 0 THEN 'expiry' WHEN (expiry_date - CURRENT_DATE) <= 30 THEN 'danger' WHEN (expiry_date - CURRENT_DATE) <= 90 THEN 'warning' ELSE 'safe' END AS status`
        ),
      ])
      .from("product_batches as pb");

    baseQuery.innerJoin("product_stocks as ps", function () {
      this.on("ps.product_id", "=", "pb.product_id");
      this.on("ps.tenant_id", "=", "pb.tenant_id");
    });

    baseQuery.innerJoin("products", function () {
      this.on("products.id", "pb.product_id");
      this.on("products.id", "ps.product_id");
    });

    baseQuery.where("pb.tenant_id", tenantId);

    let query = knex.with("product_expiry", (qb) => {
      qb.select([
        "sub.product_id",
        "sub.product_name",
        "sub.sku",
        "sub.batch_number",
        "sub.expiry_date",
        "sub.available_stock",
        "sub.nilai",
        "sub.days",
        knex.raw(
          `CASE WHEN sub.days <= 0 THEN 'expiry' WHEN sub.days <= 30 THEN 'danger' WHEN sub.days <= 90 THEN 'warning' ELSE 'safe' END AS status_expiry`
        ),
      ])
        .from(baseQuery.as("sub"))
    }).select([
       knex.raw("COUNT(pe.product_id) AS total_product"),
        knex.raw("COALESCE(SUM(pe.nilai),0) AS total_value"),
        knex.raw("COALESCE(SUM(pe.nilai) FILTER(WHERE pe.status_expiry = 'expiry'),0) AS expiry_value"),
        knex.raw("COUNT(*) FILTER (WHERE pe.status_expiry = 'expiry')  AS expiry"),
        knex.raw("COUNT(*) FILTER (WHERE pe.status_expiry = 'danger')  AS danger"),
        knex.raw("COUNT(*) FILTER (WHERE pe.status_expiry = 'warning') AS warning"),
        knex.raw("COUNT(*) FILTER (WHERE pe.status_expiry = 'safe')    AS safe")
    ]).from("product_expiry as pe");

    return query.first();
  }


  async getAllExpiryTrackings(queryParams: any) {
    let query = knex
      .select([
        "products.id as product_id",
        "products.name as product_name",
        "products.sku",
        "pb.batch_number",
        "pb.expiry_date",
        "ps.available_stock",
        knex.raw("ps.available_stock * pb.unit_cost as nilai"),
        knex.raw("(expiry_date - CURRENT_DATE) AS days"),
        knex.raw(
          `CASE WHEN (expiry_date - CURRENT_DATE) <= 0 THEN 'expiry' WHEN (expiry_date - CURRENT_DATE) <= 30 THEN 'danger' WHEN (expiry_date - CURRENT_DATE) <= 90 THEN 'warning' ELSE 'safe' END AS status`
        ),
      ])
      .from("product_batches as pb");

    query.innerJoin("product_stocks as ps", function () {
      this.on("ps.product_id", "=", "pb.product_id");
      this.on("ps.tenant_id", "=", "pb.tenant_id");
    });

    query.innerJoin("products", function () {
      this.on("products.id", "pb.product_id");
      this.on("products.id", "ps.product_id");
    });

    if (queryParams.status) {
      query.where("status", queryParams.status);
    }

    return query;
  }
}
