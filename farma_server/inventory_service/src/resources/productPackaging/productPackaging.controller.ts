// productPackaging.controller.ts
import { Request, Response } from "express";
import { ProductPackagingService } from "./productPackaging.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ProductPackagingController {
  private service: ProductPackagingService;

  constructor() {
    this.service = new ProductPackagingService();
  }

  async create(req: Request, res: Response) {
    try {
      const result = await this.service.create(req.body);
      return ResponseHandler.ok(result, res, "Packaging level berhasil dibuat");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const { productId } = req.query;
      const data = await this.service.findAll(productId as string);
      return ResponseHandler.ok(data, res);
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const data = await this.service.findById(req.params.id);
      if (!data) return ResponseHandler.notFound(null, res, "Packaging level not found");
      return ResponseHandler.ok(data, res);
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const data = await this.service.update(req.params.id, req.body);
      return ResponseHandler.ok(data, res, "Packaging level berhasil diupdate");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.service.delete(req.params.id);
      return ResponseHandler.ok({}, res, "Packaging level berhasil dihapus");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }
}
