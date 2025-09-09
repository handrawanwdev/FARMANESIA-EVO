import knex from "../../database/knex";
import { Warehouse } from "./warehouse.interface";

export class WarehouseRepository {
  constructor() {}

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: Warehouse[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex.from<Warehouse>("warehouses");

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

  async getProductsInWarehouse(warehouseId: string): Promise<any[]> {
    let query = knex.select([
      "warehouses.id as warehouse_id",
      "warehouses.warehouse_name",
      knex.raw("COUNT(products.id)::INTEGER as product_count"),
      knex.raw(`
        JSON_AGG(JSON_BUILD_OBJECT(
          'product_id', products.id,
          'product_name', products.name,
          'quantity', product_stocks.quantity,
          'buffer_stock', products.buffer_stock,
          'max_stock', products.max_stock,
          'min_stock', products.min_stock
        )) as products  
      `)
    ]).from("warehouses");
    query.innerJoin("racks", "warehouses.id", "racks.warehouse_id");
    query.innerJoin("product_stocks", "racks.id", "product_stocks.racks_id");
    query.innerJoin("products", "product_stocks.product_id", "products.id");

    query.where("warehouses.id", warehouseId);

    query.groupBy("warehouses.id");

    return query;
  }
  
  async findById(id: string): Promise<Warehouse | undefined> {
    return knex<Warehouse>("warehouses").where({ id }).first();
  }

  async create(data: Omit<Warehouse, "id" | "created_at" | "updated_at">): Promise<Warehouse> {
    const [created] = await knex<Warehouse>("warehouses")
      .insert(data)
      .returning("*");
    return created;
  }

  async update(id: string, data: Partial<Warehouse>): Promise<Warehouse | undefined> {
    const [updated] = await knex<Warehouse>("warehouses")
      .where({ id })
      .update({ ...data, updated_at: knex.fn.now() })
      .returning("*");
    return updated;
  }

  async delete(id: string): Promise<number> {
    return knex<Warehouse>("warehouses").where({ id }).delete();
  }
}
