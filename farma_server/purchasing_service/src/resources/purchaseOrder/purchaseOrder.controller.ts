import { Request, Response } from "express";
import { PurchaseOrderService } from "./purchaseOrder.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class PurchaseOrderController {
  private service = new PurchaseOrderService();

  async create(req: Request, res: Response) {
    try {
      const po = await this.service.create(req.body);
      return ResponseHandler.ok(po, res, "Purchase order berhasil dibuat");
    } catch (err: any) {
      console.log(err);
      if(err.message === "Order number already exists"){
        return ResponseHandler.duplicated(null, res, err.message);
      }else{
        return ResponseHandler.error(err, res, err.message || "Gagal membuat purchase order");
      }
    }
  }

  async findAll(req: Request, res: Response) {
    const { page = 1, limit = 10 } = req.query;
    const result = await this.service.findAll(Number(page), Number(limit));
    return ResponseHandler.ok(result, res);
  }

  async findByOrderNumber(req: Request, res: Response) {
    const po = await this.service.findByOrderNumber(req.params.order_number);
    if (!po) return ResponseHandler.notFound(null, res, "Purchase order tidak ditemukan");
    return ResponseHandler.ok(po, res);
  }

  async findApprovals(req: Request, res: Response) {
    const approvals = await this.service.findApprovals(req.params.id);
    return ResponseHandler.ok(approvals, res);
  }

  async approve(req: Request, res: Response) {
    try {
      const approval = await this.service.approve(req.params.id, req.body);
      return ResponseHandler.ok(approval, res, "Purchase order berhasil disetujui");
    } catch (err) {
      return ResponseHandler.error(err, res);
    }
  }

  async findById(req: Request, res: Response) {
    const po = await this.service.findById(req.params.id);
    if (!po) return ResponseHandler.notFound(null, res, "Purchase order tidak ditemukan");
    return ResponseHandler.ok(po, res);
  }

  async update(req: Request, res: Response) {
    const po = await this.service.update(req.params.id, req.body);
    return ResponseHandler.ok(po, res, "Purchase order berhasil diperbarui");
  }

  async delete(req: Request, res: Response) {
    await this.service.delete(req.params.id);
    return ResponseHandler.ok({}, res, "Purchase order berhasil dihapus");
  }
}
