import db from "../../database/knex";
import { Stocktake, StocktakeItem } from "./stocktake.interface";

export class StocktakeRepository {
  async createStocktake(data: Partial<Stocktake>): Promise<Stocktake> {
    const [row] = await db("stocktakes").insert(data).returning("*");
    return row;
  }

  async findAllStocktakes(): Promise<Stocktake[]> {
    return db("stocktakes").select("*");
  }

  async findStocktakeById(id: string): Promise<Stocktake | undefined> {
    return db("stocktakes").where({ id }).first();
  }

  async updateStocktake(id: string, data: Partial<Stocktake>): Promise<Stocktake> {
    const [row] = await db("stocktakes").where({ id }).update(data).returning("*");
    return row;
  }

  async deleteStocktake(id: string): Promise<void> {
    await db("stocktakes").where({ id }).del();
  }

  // --- ITEMS ---
  async createItem(data: Partial<StocktakeItem>): Promise<StocktakeItem> {
    const [row] = await db("stocktake_items").insert(data).returning("*");
    return row;
  }

  async findItemsByStocktake(stocktake_id: string): Promise<any[]> {
    return db.from("stocktake_items")
      .select(
        "stocktake_items.*",
        "products.name as product_name",
        "racks.name as rack_name"
      )
      .leftJoin("products", "stocktake_items.product_id", "products.id")
      .leftJoin("racks", "stocktake_items.racks_id", "racks.id")
      .where("stocktake_items.stocktake_id", stocktake_id);
  }

  async findItemById(id: string): Promise<StocktakeItem | undefined> {
    return db("stocktake_items").where({ id }).first();
  }

  async updateItem(id: string, data: Partial<StocktakeItem>): Promise<StocktakeItem> {
    const [row] = await db("stocktake_items").where({ id }).update(data).returning("*");
    return row;
  }

  async deleteItem(id: string): Promise<void> {
    await db("stocktake_items").where({ id }).del();
  }
}
