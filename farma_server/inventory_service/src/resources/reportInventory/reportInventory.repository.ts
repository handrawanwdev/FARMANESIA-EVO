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
}
