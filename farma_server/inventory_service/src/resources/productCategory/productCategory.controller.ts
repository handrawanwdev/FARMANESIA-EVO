import { Request, Response } from "express";
import { ProductCategoryService } from "./productCategory.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import {
  validate as uuidValidate,
} from "uuid";

export class ProductCategoryController {
  private service = new ProductCategoryService();

  async create(req: Request, res: Response) {
    try {
      const category = await this.service.create(req.body);
      return ResponseHandler.ok(category, res, "Kategori berhasil dibuat");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async findAll(req: Request, res: Response) {
    const { page = 1, limit = 10, ...filters } = req.query;
    const result = await this.service.findAll(filters, Number(page), Number(limit));
    return ResponseHandler.ok(result, res);
  }

  async findById(req: Request, res: Response) {
    if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "ID tidak valid");
    const category = await this.service.findById(req.params.id);
    if (!category) return ResponseHandler.notFound(null, res, "Kategori tidak ditemukan");
    return ResponseHandler.ok(category, res);
  }

  async update(req: Request, res: Response) {
    const category = await this.service.update(req.params.id, req.body);
    return ResponseHandler.ok(category, res, "Kategori berhasil diperbarui");
  }

  async delete(req: Request, res: Response) {
    await this.service.delete(req.params.id);
    return ResponseHandler.ok({}, res, "Kategori berhasil dihapus");
  }
}
