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
    } catch (err: any) {
      console.log("Error in create category controller:", err);
      return ResponseHandler.error(err, res, err.message || "Terjadi kesalahan saat membuat kategori");
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, ...filters } = req.query;
      const result = await this.service.findAll(filters, Number(page), Number(limit));
      return ResponseHandler.ok(result, res);
    } catch (error: any) {
      console.log("Error in findAll category controller:", error);
      return ResponseHandler.error(error, res, error.message || "Terjadi kesalahan saat mencari kategori");
    }
  }

  async findById(req: Request, res: Response) {
    try {
      if (!uuidValidate(req.params.id)) return ResponseHandler.bad(null, res, "ID tidak valid");
      const category = await this.service.findById(req.params.id);
      if (!category) return ResponseHandler.notFound(null, res, "Kategori tidak ditemukan");
    } catch (error: any) {
      console.log("Error in findById category controller:", error);
      return ResponseHandler.error(error, res, error.message || "Terjadi kesalahan saat mencari kategori");
    }
  }

  async update(req: Request, res: Response) {
    try {
      const category = await this.service.update(req.params.id, req.body);
      return ResponseHandler.ok(category, res, "Kategori berhasil diperbarui");
    } catch (error: any) {
      console.log("Error in update category controller:", error);
      return ResponseHandler.error(error, res, error.message || "Terjadi kesalahan saat memperbarui kategori");
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await this.service.delete(req.params.id);
      return ResponseHandler.ok({}, res, "Kategori berhasil dihapus");
    } catch (error: any) {
      console.log("Error in delete category controller:", error);
      return ResponseHandler.error(error, res, error.message || "Terjadi kesalahan saat menghapus kategori");
    }
  }
}
