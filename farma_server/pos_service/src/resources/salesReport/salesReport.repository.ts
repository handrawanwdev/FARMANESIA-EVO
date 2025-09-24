import knex from "../../database/knex";
import { SalesReport } from "./salesReport.interface";

export class SalesReportRepository {
  constructor() {}

  // Define controller methods here
  async getSalesLatest(page: number = 1, limit: number = 10) {
    const offset = (page - 1) * limit;

    const query = knex
      .select([
        "sales.*",
        knex.raw(`DATE(sales.sale_date) AS sale_date`),
        knex.raw(`CAST(sales.sale_date AS TIME) AS sale_time`),
        knex.raw(
          `CASE WHEN sales.customer_id IS NULL THEN 'Customer Walk IN' ELSE customers.full_name END AS customer_name`
        ),
      ])
      .from("sales");

    query.leftJoin("customers", "sales.customer_id", "customers.id");

    query.orderBy("sales.sale_date", "desc");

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

  async getSummarySalesLatest() {
    const result = await knex("sales")
      .select([
        knex.raw("COUNT(*) AS total_sales"),
        knex.raw(
          "COUNT(*) FILTER (WHERE sales.sale_date >= NOW() - INTERVAL '1 DAY' AND sales.sale_date < NOW()) AS total_tx_today"
        ),
        knex.raw(
          "SUM(sales.total) FILTER (WHERE sales.sale_date >= NOW() - INTERVAL '1 DAY' AND sales.sale_date < NOW()) AS total_sales_today"
        ),
        knex.raw("SUM(sales.total) AS total_revenue"),
        knex.raw("AVG(sales.total) AS average_sale_value"),
      ])
      .first();

    return result;
  }

  async getSummarySales() {
    const result = await knex("sales")
      .select([
        knex.raw("COUNT(*) AS total_sales"),
        knex.raw("SUM(sales.total) AS total_revenue_sales"),
        knex.raw(
          "SUM(sales.total) FILTER (WHERE sales.sale_date >= NOW() - INTERVAL '30 DAY' AND sales.sale_date < NOW()) AS total_revenue"
        ),
        knex.raw(
          "COUNT(*) FILTER (WHERE sales.sale_date >= NOW() - INTERVAL '30 DAY' AND sales.sale_date < NOW()) AS total_tx_revenue"
        ),
        knex.raw("AVG(sales.total) AS average_sales_value"),
        knex.raw(
          "COUNT(*) FILTER (WHERE sales.customer_id IS NOT NULL) AS total_customers"
        ),
        knex.raw(
          "COUNT(*) FILTER (WHERE sales.customer_id IS NULL) AS total_customers_walk_in"
        ),
      ])
      .first();

    return result;
  }

  async getHistoryPromoAndVoucher(
    page: number = 1,
    limit: number = 10,
    queryParams?: any
  ) {
    const offset = (page - 1) * limit;
    const query = knex("promotion_redemptions as pr")
      .select([
        "s.invoice_number as trx_id",
        knex.raw("TO_CHAR(s.created_at, 'DD/MM/YYYY') as tanggal"),
        knex.raw("COALESCE(c.full_name,'Customer Walk IN') as pelanggan"),
        "t.name as cabang",
        knex.raw(`
      CASE 
        WHEN p.discount_type IS NOT NULL THEN 'Promosi'
        ELSE 'Voucher'
      END as tipe
    `),
        knex.raw("COALESCE(v.code, p.name) as kode_nama_promo"),
        "pr.discount_amount as nilai_diskon",
        knex.raw("CONCAT('Kasir: ', e.full_name) as kasir"),
      ])
      .leftJoin("promotions as p", "pr.promotion_id", "p.id")
      .leftJoin(
        knex.raw("vouchers as v on (pr.extra_data->>'voucher_id') = v.id::text")
      )
      .leftJoin("sales as s", "pr.sale_id", "s.id")
      .leftJoin("customers as c", "pr.customer_id", "c.id")
      .leftJoin("employees as e", "s.employee_id", "e.id")
      .leftJoin("tenants as t", "s.tenant_id", "t.id");

    if (queryParams) {
      // Apply any additional filtering based on queryParams
      if (queryParams.startDate && queryParams.endDate) {
        query.whereBetween("DATE(s.created_at)", [
          queryParams.startDate,
          queryParams.endDate,
        ]);
      }
      if (queryParams.tenantId) {
        query.where("s.tenant_id", queryParams.tenantId);
      }
      if (queryParams.type) {
        if (queryParams.type === "promo") {
          query.whereNotNull("pr.promotion_id");
        } else if (queryParams.type === "voucher") {
          query.whereNull("pr.promotion_id");
        }
      }
      if (queryParams.search) {
        query.andWhere(function () {
          this.where("s.invoice_number", "ilike", `%${queryParams.search}%`)
            .orWhere("v.code", "ilike", `%${queryParams.search}%`)
            .orWhere("p.name", "ilike", `%${queryParams.search}%`);
        });
      }
      if (queryParams.customer_name) {
        query.where(
          knex.raw("COALESCE(c.full_name,'Customer Walk IN')"),
          "ilike",
          `%${queryParams.customer_name}%`
        );
      }
      if (queryParams.employee_name) {
        query.where("e.full_name", "ilike", `%${queryParams.employee_name}%`);
      }
    }

    query.orderBy("s.created_at", "desc");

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

  async getHistorySummaryPromoAndVoucher(queryParams?: any) {
    const query = knex
      .with("redemption_summary", (qb) => {
        qb.select(
          knex.raw(`
        CASE 
          WHEN p.id IS NOT NULL THEN 'promosi'
          ELSE 'voucher'
        END as tipe
      `),
          knex.raw("SUM(pr.discount_amount) as total_diskon"),
          knex.raw("COUNT(DISTINCT pr.sale_id) as total_transaksi")
        )
          .from("promotion_redemptions as pr")
          .leftJoin("promotions as p", "pr.promotion_id", "p.id")
          .leftJoin(
            knex.raw("vouchers v ON pr.extra_data->>'voucher_id' = v.id::text")
          )
          .groupByRaw("1");
      })
      .with("total_summary", (qb) => {
        qb.select(
          knex.raw("'total' as tipe"),
          knex.raw("SUM(total_diskon) as total_diskon"),
          knex.raw("SUM(total_transaksi) as total_transaksi")
        ).from("redemption_summary");
      })
      .select("*")
      .from("redemption_summary")
      .unionAll([knex.select("*").from("total_summary")]);

    return query.first();
  }
}
