// product.controller.ts
import { Request, Response } from "express";
import { ProductService } from "./product.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class ProductController {
  private service = new ProductService();

  async create(req: Request, res: Response) {
    try {
      const product = await this.service.create(req.body);
      return ResponseHandler.ok(product, res, "Product berhasil dibuat", {
        description: "Product berhasil dibuat",
        schema: {
          code: 200,
          message: "Product berhasil dibuat",
          result: product,
        },
      });
    } catch (err) {
      console.log(err);
      return ResponseHandler.error(err, res);
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const tenantId = req.query.tenantId as string;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const products = await this.service.findAll(tenantId, page, limit, req.query);
      return ResponseHandler.ok(products, res, "Daftar product berhasil diambil");
    } catch (err) {
      console.log(err);
      return ResponseHandler.error(err, res);
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const product = await this.service.findById(req.params.id);
      if (!product) return ResponseHandler.notFound(null, res, "Product tidak ditemukan");
      return ResponseHandler.ok(product, res);
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async update(req: Request, res: Response) {
    try {
      const product = await this.service.update(req.params.id, req.body);
      return ResponseHandler.ok(product, res, "Product berhasil diupdate");
    } catch (err) {
      console.log(err);
      return ResponseHandler.error(err, res);
    }
  }

  async softDelete(req: Request, res: Response) {
    try {
      await this.service.softDelete(req.params.id);
      return ResponseHandler.ok({}, res, "Product berhasil dihapus");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }
}
