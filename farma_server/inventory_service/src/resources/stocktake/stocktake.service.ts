import { StocktakeRepository } from "./stocktake.repository";
import { Stocktake, StocktakeItem } from "./stocktake.interface";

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

  async findItemsByStocktake(stocktake_id: string) {
    return this.repo.findItemsByStocktake(stocktake_id);
  }

  async findItemById(id: string) {
    return this.repo.findItemById(id);
  }

  async updateItem(id: string, data: Partial<StocktakeItem>) {
    return this.repo.updateItem(id, data);
  }

  async deleteItem(id: string) {
    return this.repo.deleteItem(id);
  }
}
