import db from "../../database/knex";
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
          knex.raw(
            "(SELECT SUM(total_value) FROM stock_values) as total_nilai"
          ),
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
        knex.raw(
          "GREATEST(p.min_stock - COALESCE(SUM(pb.quantity), 0), 0) as defisit"
        ),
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

  async getStocktakeSummary(tenantId?: string) {
    const query = knex
      .with("summary", (qb) => {
        qb.select(
          "st.id as stocktake_id",
          "st.name as stocktake_code",
          knex.raw("st.created_at::date as stocktake_date"),
          knex.raw("NULL::text as created_by"),
          "st.status",
          knex.raw("COUNT(si.id) as total_item"),
          knex.raw(
            "SUM(CASE WHEN COALESCE(si.variance,0) = 0 THEN 1 ELSE 0 END) as sesuai"
          ),
          knex.raw(
            "SUM(CASE WHEN COALESCE(si.variance,0) <> 0 THEN 1 ELSE 0 END) as selisih"
          ),
          knex.raw("COALESCE(SUM(si.variance_value), 0) as selisih_nilai")
        )
          .from("stocktakes as st")
          .leftJoin("stocktake_items as si", "si.stocktake_id", "st.id")
          .where((builder) => {
            if (tenantId) {
              builder.where("st.tenant_id", tenantId);
            }
          })
          .groupByRaw("st.id, st.name, st.created_at::date, st.status");
      })
      .select(
        knex.raw("SUM(summary.total_item) as total_item"),
        knex.raw("SUM(summary.sesuai) as sesuai"),
        knex.raw("SUM(summary.selisih) as selisih"),
        knex.raw(`
        CASE 
          WHEN SUM(summary.total_item) = 0 THEN 100
          ELSE ROUND(SUM(summary.sesuai) * 100.0 / SUM(summary.total_item), 2)
        END as tingkat_akurasi
      `),
        knex.raw("SUM(summary.selisih_nilai) as selisih_nilai")
      )
      .from("summary");

    return query.first();
  }

  async getTotalInventoryValue(tenantId?: string) {
    const query = knex
      .with("category_summary", (qb) => {
        qb.select("category_id")
          .from("products")
          .whereNull("deleted_at")
          .groupBy("category_id");
      })
      .select({
        total_produk: knex("products as p")
          .count("*")
          .whereNull("p.deleted_at"),
        kategori: knex("category_summary").count("*"),
        stok_rendah: knex("products as p")
          .count("p.id")
          .join(
            knex("product_stocks")
              .select("product_id")
              .sum("total_stock as total_stock")
              .groupBy("product_id")
              .as("ps"),
            "ps.product_id",
            "p.id"
          )
          .whereNull("p.deleted_at")
          .whereRaw("ps.total_stock <= (p.min_stock + p.buffer_stock)"),
      });

    if (tenantId) {
      query.where("p.tenant_id", tenantId);
    }

    return query.first();
  }

  async getCategoryTrend() {
    const query = knex
      .with("trend", (qb) => {
        qb.select([
          "pc.name as category_name",
          knex.raw("DATE_TRUNC('month', si.created_at) as bulan"),
          knex.raw("SUM(si.total_price) as total_penjualan"),
        ])
          .from("sale_items as si")
          .join("products as p", "p.id", "si.product_id")
          .join("product_categories as pc", "pc.id", "p.category_id")
          .whereRaw("si.created_at >= DATE_TRUNC('year', CURRENT_DATE)")
          .whereNull("p.deleted_at")
          .groupBy("pc.name", knex.raw("DATE_TRUNC('month', si.created_at)"));
      })
      .with("growth", (qb) => {
        qb.select([
          "category_name",
          "bulan",
          "total_penjualan",
          knex.raw(`
      ROUND(
        (
          total_penjualan - COALESCE(LAG(total_penjualan) OVER (PARTITION BY category_name ORDER BY bulan), 0)
        ) / NULLIF(COALESCE(LAG(total_penjualan) OVER (PARTITION BY category_name ORDER BY bulan), 0), 0) * 100,
        2
      ) as growth_percent
    `),
        ]).from("trend");
      })
      .select([
        "category_name",
        "bulan",
        "total_penjualan",
        "growth_percent",
        knex.raw(`
    CASE 
      WHEN growth_percent > 0 THEN 'Meningkat'
      WHEN growth_percent < 0 THEN 'Menurun'
      ELSE 'Tetap'
    END as trend_status
  `),
      ])
      .from("growth")
      .orderBy(["category_name", "bulan"]);
    return query;
  }

  async getAnalysisProduct(tenantId?: string) {
    const query = knex
      .with("total_produk", (qb) => {
        qb.select(knex.raw("COUNT(*) as total"))
          .from("products")
          .where("is_active", true);
      })
      .with("produk_bergerak", (qb) => {
        qb.select(knex.raw("COUNT(DISTINCT p.id) as bergerak"))
          .from("products as p")
          .join("sale_items as si", "si.product_id", "p.id")
          .where("p.is_active", true);
      })
      .with("slow_moving", (qb) => {
        qb.select(knex.raw("COUNT(*) as slow"))
          .from("products as p")
          .where("p.is_active", true)
          .whereNotExists(function () {
            this.select(knex.raw("1"))
              .from("sale_items as si")
              .whereRaw("si.product_id = p.id")
              .andWhere(
                "si.created_at",
                ">=",
                knex.raw("NOW() - INTERVAL '30 days'")
              );
          });
      })
      .with("modal_avg", (qb) => {
        qb.select("product_id")
          .avg("unit_cost as avg_cost")
          .from("purchase_receipt_items")
          .groupBy("product_id");
      })
      .with("margin", (qb) => {
        qb.select(
          knex.raw(`
          ROUND(
            (SUM(si.total_price - (si.quantity * ma.avg_cost)) / NULLIF(SUM(si.total_price),0)) * 100
          ,2) as rata_margin
        `)
        )
          .from("sale_items as si")
          .join("modal_avg as ma", "ma.product_id", "si.product_id");
      })
      .select(
        knex.raw("(SELECT total FROM total_produk) as total_produk_aktif"),
        knex.raw(`(
        SELECT ROUND(bergerak::decimal / total * 100, 2)
        FROM produk_bergerak, total_produk
      ) as persen_bergerak`),
        knex.raw("(SELECT slow FROM slow_moving) as produk_slow_moving"),
        knex.raw("(SELECT rata_margin FROM margin) as rata_rata_margin")
      );

    return query.first();
  }

  async warehouseProductCount(warehouseId?: string) {
    const query = knex
      .with("avg_cost", (qb) => {
        qb.select("product_id")
          .avg("unit_cost as avg_cost")
          .from("purchase_receipt_items")
          .groupBy("product_id");
      })
      .with("warehouse_summary", (qb) => {
        qb.select(
          "w.id as warehouse_id",
          "w.warehouse_name",
          "w.address",
          knex.raw("COUNT(DISTINCT ps.product_id) as jumlah_produk"),
          knex.raw(
            "COALESCE(SUM(ps.total_stock * ac.avg_cost), 0) as nilai_total"
          )
        )
          .from("warehouses as w")
          .join("racks as r", "r.warehouse_id", "w.id")
          .join("product_stocks as ps", "ps.racks_id", "r.id")
          .join("products as p", "p.id", "ps.product_id")
          .leftJoin("avg_cost as ac", "ac.product_id", "p.id")
          .where("p.is_active", true)
          .groupBy("w.id", "w.warehouse_name", "w.address");
      })
      .select(
        "warehouse_name as lokasi",
        "address",
        "jumlah_produk",
        "nilai_total",
        knex.raw(
          "ROUND((nilai_total / SUM(nilai_total) OVER()) * 100, 1) as persen"
        )
      )
      .from("warehouse_summary")
      .orderBy("nilai_total", "desc");
    if (warehouseId) {
      query.where("warehouse_id", warehouseId);
    }
    return query;
  }
}
