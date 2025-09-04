import { Request, Response } from "express";
import { ProductPriceService } from "./productPrices.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ProductPriceController {
  private service = new ProductPriceService();

  async create(req: Request, res: Response) {
    try {
      const price = await this.service.create(req.body);
      return ResponseHandler.ok(price, res, "Product price berhasil dibuat");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async findAll(req: Request, res: Response) {
    const { page = 1, limit = 10, ...filters } = req.query;
    const result = await this.service.findAll(
      filters,
      Number(page),
      Number(limit)
    );
    return ResponseHandler.ok(result, res);
  }

  async findById(req: Request, res: Response) {
    const price = await this.service.findById(req.params.id);
    if (!price) return ResponseHandler.notFound(null, res, "Product price not found");
    return ResponseHandler.ok(price, res);
  }

  async update(req: Request, res: Response) {
    const price = await this.service.update(req.params.id, req.body);
    return ResponseHandler.ok(price, res, "Product price berhasil diupdate");
  }

  async delete(req: Request, res: Response) {
    await this.service.delete(req.params.id);
    return ResponseHandler.ok({}, res, "Product price berhasil dihapus");
  }
}
