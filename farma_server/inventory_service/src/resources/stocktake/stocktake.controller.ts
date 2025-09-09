import { Request, Response } from "express";
import { StocktakeService } from "./stocktake.service";

import {
  responseHandler as ResponseHandler,
} from "../../utils/responseHandler";

export class StocktakeController {
  private service = new StocktakeService();
  
  // STOCKTAKES
  async createStocktake(req: Request, res: Response) {
    try {
      const data = await this.service.createStocktake(req.body);
      ResponseHandler.ok(data, res, "Stocktake created successfully");
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async getStocktakes(_: Request, res: Response) {
    try {
      const data = await this.service.findAllStocktakes();
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async getStocktake(req: Request, res: Response) {
    try {
      const data = await this.service.findStocktakeById(req.params.id);
      if (!data) return ResponseHandler.notFound(null, res, "Stocktake not found");
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async updateStocktake(req: Request, res: Response) {
    try {
      const data = await this.service.updateStocktake(req.params.id, req.body);
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async deleteStocktake(req: Request, res: Response) {
    try {
      await this.service.deleteStocktake(req.params.id);
      ResponseHandler.ok(null, res, "Deleted successfully");
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  // ITEMS
  async createItem(req: Request, res: Response) {
    try {
      const data = await this.service.createItem(req.body);
      ResponseHandler.ok(data, res, "Item created successfully");
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async multipleCreateItems(req: Request, res: Response) {
    try {
      const data = await this.service.multipleCreateItems(req.body);
      ResponseHandler.ok(data, res, "Items created successfully");
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async getItems(req: Request, res: Response) {
    try {
      const data = await this.service.findItemsByStocktake(req.params.stocktakeId);
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async getItem(req: Request, res: Response) {
    try {
      const data = await this.service.findItemById(req.params.id);
      if (!data) return ResponseHandler.notFound(null, res, "Item not found");
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async findByStocktakeItems(req: Request, res: Response) {
    try {
      const data = await this.service.findByStocktakeItems(req.params.stocktakeId);
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async updateItem(req: Request, res: Response) {
    try {
      const data = await this.service.updateItem(req.params.id, req.body);
      ResponseHandler.ok(data, res);
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }

  async deleteItem(req: Request, res: Response) {
    try {
      await this.service.deleteItem(req.params.id);
      ResponseHandler.ok(null, res, "Deleted successfully");
    } catch (error: any) {
      ResponseHandler.error({}, res, error.message);
    }
  }
}
