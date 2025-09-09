import knex from "../../database/knex";
import { Stocktake, StocktakeItem } from "./stocktake.interface";

export class StocktakeRepository {
  async createStocktake(data: Partial<Stocktake>): Promise<Stocktake> {
    let checkTenantId = await knex("tenants").where({ id: data.tenant_id }).first();
    if (!checkTenantId) throw new Error("Tenant ID not found");
    const [row] = await knex("stocktakes").insert(data).returning("*");
    return row;
  }

  async findAllStocktakes(): Promise<Stocktake[]> {
    return knex("stocktakes").select("*");
  }

  async findStocktakeById(id: string): Promise<Stocktake | undefined> {
    return knex("stocktakes").where({ id }).first();
  }

  async updateStocktake(id: string, data: Partial<Stocktake>): Promise<Stocktake> {
    const [row] = await knex("stocktakes").where({ id }).update(data).returning("*");
    return row;
  }

  async deleteStocktake(id: string): Promise<void> {
    await knex("stocktakes").where({ id }).del();
  }

  // --- ITEMS ---
  async createItem(data: Partial<StocktakeItem>): Promise<StocktakeItem> {
    let checkStocktakeId = await knex("stocktakes").where({ id: data.stocktake_id }).first();
    if (!checkStocktakeId) throw new Error("Stocktake ID not found");
    
    let checkProductId = await knex("products").where({ id: data.product_id }).first();
    if (!checkProductId) throw new Error("Product ID not found");

    const [row] = await knex("stocktake_items").insert(data).returning("*");
    return row;
  }

  async multipleCreateItems(data: Partial<{items: StocktakeItem[]}>): Promise<void | any[]> {
    for (const item of data.items || []) {
      let checkStocktakeId = await knex("stocktakes").where({ id: item.stocktake_id }).first();
      if (!checkStocktakeId) throw new Error(`Stocktake ID ${item.stocktake_id} not found`);
      let checkProductId = await knex("products").where({ id: item.product_id }).first();
      if (!checkProductId) throw new Error(`Product ID ${item.product_id} not found`);
    }

    const rows = await knex("stocktake_items").insert(data.items).returning("*");
    return rows;
  }

  async findItemsByStocktake(stocktake_id: string): Promise<any[]> {
    return knex.from("stocktake_items")
      .select(
        "stocktake_items.*",
        "products.name as product_name",
      )
      .leftJoin("products", "stocktake_items.product_id", "products.id")
      .where("stocktake_items.stocktake_id", stocktake_id);
  }

  async findItemById(id: string): Promise<StocktakeItem | undefined> {
    return knex("stocktake_items").where({ id }).first();
  }

  async findByStocktakeItems(stocktake_id: string) {
    let query = knex.select([
      "stocktake.*",
      knex.raw(`COUNT(stocktake_items.id) as total_items`),
      knex.raw(`COALESCE(json_agg(
        jsonb_build_object(
          'id', stocktake_items.id,
          'product_id', stocktake_items.product_id,
          'product_name', products.name,
          'system_stock', stocktake_items.system_stock,
          'counted_stock', stocktake_items.counted_stock,
          'variance', stocktake_items.variance,
          'batch_number', stocktake_items.batch_number,
          'expiry_date', stocktake_items.expiry_date,
          'notes', stocktake_items.notes,
          'counted_by', stocktake_items.counted_by
        )  
      ) FILTER (WHERE stocktake_items.id IS NOT NULL), '[]') as items`),
    ]).from("stocktakes as stocktake");

    query.leftJoin("stocktake_items", "stocktake.id", "stocktake_items.stocktake_id");
    query.innerJoin("products", "stocktake_items.product_id", "products.id");

    query.where("stocktake.id", stocktake_id);
    
    query.groupBy("stocktake.id");

    return query.first();
  }

  async updateItem(id: string, data: Partial<StocktakeItem>): Promise<StocktakeItem> {
    const [row] = await knex("stocktake_items").where({ id }).update(data).returning("*");
    return row;
  }

  async deleteItem(id: string): Promise<void> {
    await knex("stocktake_items").where({ id }).del();
  }
}
