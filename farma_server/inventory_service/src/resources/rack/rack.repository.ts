import knex from "../../database/knex";
import { Rack } from "./rack.interface";

export class RackRepository {
  async findAll(page: number = 1, limit: number = 10): Promise<{ data: Rack[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex.select([
      "racks.*",
      "warehouses.id as warehouse_id",
      "warehouses.warehouse_name as warehouse_name",
      knex.raw("COALESCE(SUM(product_stocks.quantity), 0) as total_stock"),
      knex.raw("ROUND(COALESCE(SUM(product_stocks.quantity), 0)::numeric(15,2) / NULLIF(racks.capacity, 0) * 100, 2) as used_capacity"),
      knex.raw("100 - ROUND(COALESCE(SUM(product_stocks.quantity), 0)::numeric(15,2) / NULLIF(racks.capacity, 0) * 100, 2) as free_capacity"),
    ]).from<Rack>("racks");

    query.innerJoin("warehouses", "racks.warehouse_id", "warehouses.id");
    query.leftJoin("product_stocks", function() {
      this.on("racks.id", "product_stocks.racks_id");
      this.andOn("warehouses.tenant_id", "product_stocks.tenant_id");
    });
    query.leftJoin("product_batches", function() {
      this.on("product_stocks.product_id", "product_batches.product_id");
      this.andOn("product_stocks.tenant_id", "product_batches.tenant_id");
    });

    query.groupBy("racks.id", "warehouses.id");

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

   async getProductsInRacks(racksId: string): Promise<any[]> {
    let query = knex.select([
      "racks.id as rack_id",
      "racks.rack_name",
      knex.raw("COUNT(products.id)::INTEGER as product_count"),
      knex.raw(`
        JSON_AGG(JSON_BUILD_OBJECT(
          'product_id', products.id,
          'product_name', products.name,
          'product_sku', products.sku,
          'product_barcode', products.barcode,
          'product_unit', products.unit,
          'quantity', product_stocks.quantity,
          'buffer_stock', products.buffer_stock,
          'max_stock', products.max_stock,
          'min_stock', products.min_stock
        )) as products  
      `)
    ]).from("racks");

    query.innerJoin("product_stocks", "racks.id", "product_stocks.racks_id");
    query.innerJoin("product_batches", function() {
      this.on("product_stocks.product_id", "product_batches.product_id");
      this.andOn("product_stocks.tenant_id", "product_batches.tenant_id");
    });
    query.innerJoin("purchase_receipt_items", function() {
      this.on("product_batches.batch_number", "purchase_receipt_items.batch_number");
      this.andOn("product_batches.product_id", "purchase_receipt_items.product_id");
    });
    query.innerJoin("products", "product_stocks.product_id", "products.id");

    query.where("racks.id", racksId);

    query.groupBy("racks.id");

    return query;
  }

  async findById(id: string): Promise<Rack | undefined> {
    return knex<Rack>("racks").where({ id }).first();
  }

  async create(
    data: Omit<Rack, "id" | "created_at" | "updated_at">
  ): Promise<Rack> {
    const [created] = await knex<Rack>("racks").insert(data).returning("*");
    return created;
  }

  async update(id: string, data: Partial<Rack>): Promise<Rack | undefined> {
    const [updated] = await knex<Rack>("racks")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return updated;
  }

  async delete(id: string): Promise<number> {
    return knex<Rack>("racks").where({ id }).delete();
  }
}
