// product.controller.ts
import { Request, Response } from "express";
import { ProductService } from "./product.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import fs from "fs";
import path from "path";

export class ProductController {
  private service = new ProductService();

  async create(req: Request, res: Response) {
    try {
      // const tenant_id = req.headers["x-tenant-id"];
      // if (!tenant_id) {
      //   return ResponseHandler.bad(null, res, "Header x-tenant-id wajib diisi");
      // }

      const { body } = req;

      if (req.file) {
        body.image_url =
          (global as any).__host +
          "/file-readers/read/" +
          (req.file as any).filename;
      }

      const product = await this.service.create(body);

      return ResponseHandler.ok(product, res, "Product berhasil dibuat", {
        description: "Product berhasil dibuat",
        schema: {
          code: 200,
          message: "Product berhasil dibuat",
          result: product,
        },
      });
    } catch (err: any) {
      console.log(err);
      return ResponseHandler.error(
        err,
        res,
        err.message || "Gagal membuat product"
      );
    }
  }

  async findAll(req: Request, res: Response) {
    try {
      const tenantId = req.query.tenantId as string;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const products = await this.service.findAll(
        tenantId,
        page,
        limit,
        req.query
      );
      return ResponseHandler.ok(
        products,
        res,
        "Daftar product berhasil diambil"
      );
    } catch (err) {
      console.log(err);
      return ResponseHandler.error(err, res);
    }
  }

  async findById(req: Request, res: Response) {
    try {
      const product = await this.service.findById(req.params.id);
      if (!product)
        return ResponseHandler.notFound(null, res, "Product tidak ditemukan");
      return ResponseHandler.ok(product, res);
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async update(req: Request, res: Response) {
    try {
      // const tenant_id = req.headers["x-tenant-id"];
      // if (!tenant_id) {
      //   return ResponseHandler.bad(null, res, "Header x-tenant-id wajib diisi");
      // }
      const { body } = req;

      if (req.file) {
        body.image_url =
          (global as any).__host +
          "/file-readers/read/" +
          (req.file as any).filename;
        const oldData = await this.service.findById(req.params.id);
        if (oldData?.image_url) {
          const filePath = path.join(
            (global as any).__basedir,
            "uploaded",
            path.basename(oldData.image_url)
          );
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      }

      const product = await this.service.update(req.params.id, body);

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
