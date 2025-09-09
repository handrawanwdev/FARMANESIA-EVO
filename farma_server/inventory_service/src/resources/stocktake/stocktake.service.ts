import { StocktakeRepository } from "./stocktake.repository";
import { Stocktake, StocktakeItem } from "./stocktake.interface";

import {
  validate as isValidUUID
} from "uuid";
export class StocktakeService {
  private repo = new StocktakeRepository();

  // STOCKTAKES
  async createStocktake(data: Partial<Stocktake>) {
    return this.repo.createStocktake(data);
  }

  async findAllStocktakes() {
    return this.repo.findAllStocktakes();
  }

  async findStocktakeById(id: string) {
    return this.repo.findStocktakeById(id);
  }

  async updateStocktake(id: string, data: Partial<Stocktake>) {
    return this.repo.updateStocktake(id, data);
  }

  async deleteStocktake(id: string) {
    return this.repo.deleteStocktake(id);
  }

  // ITEMS
  async createItem(data: Partial<StocktakeItem>) {
    return this.repo.createItem(data);
  }

  async multipleCreateItems(data: Partial<{items: StocktakeItem[]}>) {
    return this.repo.multipleCreateItems(data);
  }

  async findItemsByStocktake(stocktake_id: string) {
    if (!isValidUUID(stocktake_id)) throw new Error("Invalid Stocktake ID format");
    return this.repo.findItemsByStocktake(stocktake_id);
  }

  async findItemById(id: string) {
    if (!isValidUUID(id)) throw new Error("Invalid Item ID format");
    return this.repo.findItemById(id);
  }

  async findByStocktakeItems(stocktake_id: string) {
    if (!isValidUUID(stocktake_id)) throw new Error("Invalid Stocktake ID format");
    return this.repo.findByStocktakeItems(stocktake_id);
  }

  async updateItem(id: string, data: Partial<StocktakeItem>) {
    if (!isValidUUID(id)) throw new Error("Invalid Item ID format");
    return this.repo.updateItem(id, data);
  }

  async deleteItem(id: string) {
    if (!isValidUUID(id)) throw new Error("Invalid Item ID format");
    return this.repo.deleteItem(id);
  }
}
