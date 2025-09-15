import knex from "../../database/knex";
import { ReportInventory } from "./reportInventory.interface";

export class ReportInventoryRepository {
  constructor() {}

  async getInventoryValuationByCategory() {
    try {
      const stockValues = knex("product_batches as pb")
        .join("products as p", "pb.product_id", "p.id")
        .select("p.category_id")
        .select(knex.raw("SUM(pb.quantity * pb.unit_cost) as total_value"))
        .where("pb.quantity", ">", 0)
        .groupBy("p.category_id");

      const grandTotal = knex("product_batches as pb")
        .join("products as p", "pb.product_id", "p.id")
        .select(knex.raw("SUM(pb.quantity * pb.unit_cost) as grand_total"))
        .where("pb.quantity", ">", 0);

      const query = knex
        .with("stock_values", stockValues)
        .with("grand_total", grandTotal)
        .select(
          "gt.grand_total as total_nilai_stok",
          knex.raw(`
      json_agg(
        json_build_object(
          'category_name', pc.name,
          'total_value', sv.total_value,
          'percentage', ROUND((sv.total_value / gt.grand_total) * 100, 2)
        ) order by sv.total_value desc
      ) as categories
    `)
        )
        .from("stock_values as sv")
        .join("product_categories as pc", "sv.category_id", "pc.id")
        .crossJoin(knex.raw("grand_total as gt"))
        .groupBy("gt.grand_total");

      return query.first();
    } catch (error) {
      throw error;
    }
  }

  async getHighValueProducts(page: number = 1, limit: number = 10) {
    try {
      const offset = (page - 1) * limit;

      const query = knex("product_batches as pb")
        .innerJoin("products as p", "pb.product_id", "p.id")
        .leftJoin("product_categories as pc", "p.category_id", "pc.id")
        .select(
          "p.id",
          "p.name as product_name",
          "p.sku",
          "pc.name as category_name",
          knex.raw("SUM(pb.quantity) as stok"),
          knex.raw("MAX(pb.unit_cost) as harga_beli"),
          knex.raw("SUM(pb.quantity * pb.unit_cost) as nilai_total")
        )
        .where("pb.quantity", ">", 0)
        .groupBy("p.id", "p.name", "p.sku", "pc.name")
        .orderBy("nilai_total", "desc");
      const queryCount = knex
        .count("* as total")
        .from(knex.raw(`(${query.toQuery()}) as x`))
        .first();

      const [data, count] = await Promise.all([
        limit > 0 ? query.limit(limit).offset(offset) : query,
        queryCount,
      ]);

      return { data, total: parseInt(count.total, 10), page, limit };
    } catch (error) {
      throw error;
    }
  }

  async getCategorySummary() {
    try {
      const result = knex
        .with("stock_values", (qb) => {
          qb.select("p.category_id")
            .countDistinct({ jumlah_item: "p.id" })
            .select(
              knex.raw("SUM(pb.quantity * pb.unit_cost) as total_value"),
              knex.raw(`
                SUM(
                  CASE 
                    WHEN date_trunc('month', pb.created_at) = date_trunc('month', current_date)
                    THEN pb.quantity * pb.unit_cost ELSE 0 END
                ) as this_month
              `),
              knex.raw(`
                SUM(
                  CASE 
                    WHEN date_trunc('month', pb.created_at) = date_trunc('month', current_date - interval '1 month')
                    THEN pb.quantity * pb.unit_cost ELSE 0 END
                ) as last_month
              `)
            )
            .from("product_batches as pb")
            .innerJoin("products as p", "pb.product_id", "p.id")
            .where("pb.quantity", ">", 0)
            .groupBy("p.category_id");
        })
        .select(
          knex.raw("(SELECT COUNT(*) FROM stock_values) as total_kategori"),
          knex.raw(`
            (SELECT pc.name
             FROM stock_values sv
             JOIN product_categories pc ON sv.category_id = pc.id
             ORDER BY sv.total_value DESC
             LIMIT 1) as kategori_tertinggi
          `),
          knex.raw(`
            (SELECT pc.name
             FROM stock_values sv
             JOIN product_categories pc ON sv.category_id = pc.id
             ORDER BY sv.total_value ASC
             LIMIT 1) as kategori_terendah
          `),
          knex.raw("(SELECT SUM(total_value) FROM stock_values) as total_nilai"),
          knex.raw(`
            (
              SELECT COALESCE(
                json_agg(
                  json_build_object(
                    'category_name', pc.name,
                    'jumlah_item', sv.jumlah_item,
                    'nilai_rp', sv.total_value,
                    'percentage', ROUND((sv.total_value / (SELECT SUM(total_value) FROM stock_values)) * 100, 1),
                    'trend',
                      CASE
                        WHEN sv.last_month = 0 THEN '0%'
                        ELSE CONCAT(
                          ROUND(((sv.this_month - sv.last_month) / sv.last_month) * 100, 1),
                          '%'
                        )
                      END
                  ) ORDER BY sv.total_value DESC
                ), '[]'::json
              ) AS kategori_detail
              FROM stock_values sv
              JOIN product_categories pc ON sv.category_id = pc.id
            ) as kategori_detail
          `)
        );

      return result.first();
    } catch (error) {
      throw error;
    }
  }

  async getStockMovements(tenantId?: string) {
    const query = knex("stock_movements as sm")
      .join("products as p", "sm.product_id", "p.id")
      .select(
        knex.raw("sm.created_at::date as date"),
        "sm.reference_id as reference",
        "p.name as product",
        "sm.movement_type as type",
        "sm.quantity as quantity",
        "sm.notes as notes",
        knex.raw(`
          CASE 
            WHEN sm.movement_type = 'IN' THEN sm.notes
            WHEN sm.movement_type = 'OUT' THEN sm.notes
            ELSE sm.notes
          END as source_destination
        `)
      )
      .orderBy("sm.created_at", "asc");

    if (tenantId) {
      query.where("sm.tenant_id", tenantId);
    }

    return query;
  }

  async getStockDeficit(tenantId?: string) {
    const query = knex("products as p")
      .leftJoin("product_batches as pb", "pb.product_id", "p.id")
      .select(
        "p.name as produk",
        "p.sku",
        knex.raw("COALESCE(SUM(pb.quantity), 0) as stok_saat_ini"),
        "p.min_stock",
        knex.raw("GREATEST(p.min_stock - COALESCE(SUM(pb.quantity), 0), 0) as defisit"),
        knex.raw(`
          CASE
            WHEN COALESCE(SUM(pb.quantity), 0) >= p.min_stock THEN '0% di bawah minimal'
            ELSE CONCAT(
              ROUND(((p.min_stock - COALESCE(SUM(pb.quantity), 0))::numeric / p.min_stock) * 100, 0),
              '% di bawah minimal'
            )
          END as status
        `)
      )
      .groupBy("p.id", "p.name", "p.sku", "p.min_stock")
      .having("p.min_stock", ">", 0)
      .orderByRaw("(p.min_stock - COALESCE(SUM(pb.quantity), 0)) desc");

    if (tenantId) {
      query.where("p.tenant_id", tenantId);
    }

    return query;
  }
}
