import { Request, Response } from "express";
import { StocktakeService } from "./stocktake.service";

import {
  responseHandler as ResponseHandler,
} from "../../utils/responseHandler";

export class StocktakeController {
  private service = new StocktakeService();
  
  // STOCKTAKES
  async createStocktake(req: Request, res: Response) {
    const data = await this.service.createStocktake(req.body);
    ResponseHandler.ok(data, res, "Stocktake created successfully");
  }

  async getStocktakes(_: Request, res: Response) {
    const data = await this.service.findAllStocktakes();
    ResponseHandler.ok(data, res);
  }

  async getStocktake(req: Request, res: Response) {
    const data = await this.service.findStocktakeById(req.params.id);
    if (!data) return ResponseHandler.notFound(null, res, "Stocktake not found");
    ResponseHandler.ok(data, res);
  }

  async updateStocktake(req: Request, res: Response) {
    const data = await this.service.updateStocktake(req.params.id, req.body);
    ResponseHandler.ok(data, res);
  }

  async deleteStocktake(req: Request, res: Response) {
    await this.service.deleteStocktake(req.params.id);
    ResponseHandler.ok(null, res, "Deleted successfully");
  }

  // ITEMS
  async createItem(req: Request, res: Response) {
    const data = await this.service.createItem(req.body);
    ResponseHandler.ok(data, res, "Item created successfully");
  }

  async getItems(req: Request, res: Response) {
    const data = await this.service.findItemsByStocktake(req.params.stocktakeId);
    ResponseHandler.ok(data, res);
  }

  async getItem(req: Request, res: Response) {
    const data = await this.service.findItemById(req.params.id);
    if (!data) return ResponseHandler.notFound(null, res, "Item not found");
    ResponseHandler.ok(data, res);
  }

  async updateItem(req: Request, res: Response) {
    const data = await this.service.updateItem(req.params.id, req.body);
    ResponseHandler.ok(data, res);
  }

  async deleteItem(req: Request, res: Response) {
    await this.service.deleteItem(req.params.id);
    ResponseHandler.ok(null, res, "Deleted successfully");
  }
}
