
import knex from "../../database/knex";
import { SalesReport } from './salesReport.interface';

export class SalesReportRepository {
  constructor() {}

  // Define controller methods here
  async getSalesLatest(page: number = 1, limit: number = 10) {
    const offset = (page - 1) * limit;

    const query = knex.select([
      "sales.*",
      knex.raw(`DATE(sales.sale_date) AS sale_date`),
      knex.raw(`CAST(sales.sale_date AS TIME) AS sale_time`),
      knex.raw(`CASE WHEN sales.customer_id IS NULL THEN 'Customer Walk IN' ELSE customers.full_name END AS customer_name`),
    ]).from('sales');

    query.leftJoin('customers', 'sales.customer_id', 'customers.id');

    query.orderBy('sales.sale_date', 'desc');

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
    const result = await knex('sales')
      .select([
        knex.raw('COUNT(*) AS total_sales'),
        knex.raw("COUNT(*) FILTER (WHERE sales.sale_date >= NOW() - INTERVAL '1 DAY' AND sales.sale_date < NOW()) AS total_tx_today"),
        knex.raw("SUM(sales.total) FILTER (WHERE sales.sale_date >= NOW() - INTERVAL '1 DAY' AND sales.sale_date < NOW()) AS total_sales_today"),
        knex.raw('SUM(sales.total) AS total_revenue'),
        knex.raw('AVG(sales.total) AS average_sale_value'),
      ])
      .first();

    return result;
  }

  async getSummarySales() {
    const result = await knex('sales')
      .select([
        knex.raw('COUNT(*) AS total_sales'),
        knex.raw('SUM(sales.total) AS total_revenue_sales'),
        knex.raw("SUM(sales.total) FILTER (WHERE sales.sale_date >= NOW() - INTERVAL '30 DAY' AND sales.sale_date < NOW()) AS total_revenue"),
        knex.raw("COUNT(*) FILTER (WHERE sales.sale_date >= NOW() - INTERVAL '30 DAY' AND sales.sale_date < NOW()) AS total_tx_revenue"),
        knex.raw('AVG(sales.total) AS average_sales_value'),
        knex.raw("COUNT(*) FILTER (WHERE sales.customer_id IS NOT NULL) AS total_customers"),
        knex.raw("COUNT(*) FILTER (WHERE sales.customer_id IS NULL) AS total_customers_walk_in"),
      ])
      .first();

    return result;
  }
}
