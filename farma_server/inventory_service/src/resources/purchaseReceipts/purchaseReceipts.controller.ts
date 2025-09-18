import { Request, Response } from "express";
import { PurchaseReceiptService } from "./purchaseReceipts.service";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

export class PurchaseReceiptController {
  private service = new PurchaseReceiptService();

  async create (req: Request, res: Response) {
    try {
      const receipt = await this.service.create(req.body);
      return ResponseHandler.created(receipt, res);
    } catch (error: any) {
      if(error.message === "Receipt with this reference number already exists") {
        return ResponseHandler.duplicated(null, res, error.message);
      }else{
        return ResponseHandler.error(error, res, "Gagal membuat purchase receipt");
      }
    }
  };

  async findAll (req: Request, res: Response) {
    try {
      const { page, limit, ...search } = req.query;
      const receipts = await this.service.findAll(Number(page), Number(limit), search);
      return ResponseHandler.ok(receipts, res);
    } catch (error) {
      console.log(error);
      return ResponseHandler.error(error, res);
    }
  };

  async findById (req: Request, res: Response) {
    try {
      const receipt = await this.service.findById(req.params.id);
      return ResponseHandler.ok(receipt, res);
    } catch (error) {
      return ResponseHandler.error(error, res);
    }
  };

  async update (req: Request, res: Response) {
    try {
      const updated = await this.service.update(req.params.id, req.body);
      return ResponseHandler.ok(updated, res);
    } catch (error) {
      return ResponseHandler.error(error, res);
    }
  };

  async delete (req: Request, res: Response) {
    try {
      await this.service.delete(req.params.id);
      return ResponseHandler.ok({}, res);
    } catch (error) {
      return ResponseHandler.error(error, res);
    }
  };

  // ===== Items =====
  async addItem (req: Request, res: Response) {
    try {
      const item = await this.service.addItem(req.body);
      return ResponseHandler.created(item, res);
    } catch (error: any) {
      return ResponseHandler.error(error, res, error.message);
    }
  };

  async multipleAddItems (req: Request, res: Response) {
    try {
      const items = await this.service.multipleAddItems(req.body);
      return ResponseHandler.created(items, res);
    } catch (error: any) {
      return ResponseHandler.error(error, res, error.message);
    }
  };

  async findItems (req: Request, res: Response) {
    try {
      const items = await this.service.findItemsByReceiptId(req.params.receiptId);
      return ResponseHandler.ok(items, res);
    } catch (error) {
      console.log(error);
      return ResponseHandler.error(error, res);
    }
  };

  async getReceiptsWithItems (req: Request, res: Response) {
    try {
      const { page, limit, ...queryParam } = req.query;
      const receipts = await this.service.getReceiptsWithItems(queryParam);
      return ResponseHandler.ok(receipts, res);
    } catch (error: any) {
      console.log(error);
      return ResponseHandler.error(error, res, error.message || "Failed to get receipts with items");
    }
  }
}
