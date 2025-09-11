
import { Request, Response } from "express";
import { StockAdjustmentsService } from './stockAdjustments.service';
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import knex from "../../database/knex";
import { uuidv7 } from "uuidv7";
import {
  generateCode as generateAdjustmentNumber,
} from "../../utils/function";

export class StockAdjustmentsController {
  private service = new StockAdjustmentsService();

  constructor() {}

  // Define controller methods here
  async findAll(req: Request, res: Response) {
    try {
      const {page, limit, ...search} = req.query;
      let result = await this.service.findAll(Number(page), Number(limit), search);
      ResponseHandler.ok(result, res, "Stock adjustments retrieved successfully");
    } catch (error: any) {
      console.log(error);
      ResponseHandler.error(null, res, error.message || "Failed to retrieve stock adjustments");
    }
  }

  async createStockAdjustment(req: Request, res: Response) {
    const trx = await knex.transaction();
    try {
      let id = uuidv7();
      const data = req.body;
      const adjustment_number = generateAdjustmentNumber("ADJ");
      const result = await this.service.createAdjustment(trx, {
        id,
        tenant_id: data.tenant_id,
        adjustment_number: adjustment_number,
        adjustment_date: data.adjustment_date,
        created_by: data.created_by,
        status: 'draft',
        notes: data.notes || ''
      });
      await this.service.multiCreateStockAdjustments(trx, data.items.map((item: any) => ({
        ...item,
        tenant_id: data.tenant_id,
        adjustment_number: adjustment_number,
        id: uuidv7()
      })));
      await trx.commit();
      ResponseHandler.ok(result, res, "Stock adjustment created successfully");
    } catch (error: any) {
      console.log(error);
      await trx.rollback();
      ResponseHandler.error(null, res, error.message || "Failed to create stock adjustment");
    }
  }

  async multiCreateStockAdjustments(req: Request, res: Response) {
    const trx = await knex.transaction();
    try {
      const data = req.body;
      const result = await this.service.multiCreateStockAdjustments(trx, data);
      await trx.commit();
      ResponseHandler.ok(result, res, "Stock adjustments created successfully");
    } catch (error: any) {
      await trx.rollback();
      ResponseHandler.error(null, res, error.message || "Failed to create stock adjustments");
    }
  }

  async approveAdjustment(req: Request, res: Response) {
    const trx = await knex.transaction();
    try {
      const adjustmentId = req.params.adjustmentId;
      const { approvedBy } = req.body;
      await this.service.approveAdjustment(trx, adjustmentId, approvedBy);
      await trx.commit();
      ResponseHandler.ok(true, res, "Stock adjustment approved successfully");
    } catch (error: any) {
      await trx.rollback();
      ResponseHandler.error(null, res, error.message || "Failed to approve stock adjustment");
    }
  }

  async getItemsAdjustment(req: Request, res: Response) {
    try {
      const { adjustmentNumber } = req.params;
      const result = await this.service.getItemsAdjustment(adjustmentNumber);
      ResponseHandler.ok(result, res, "Items retrieved successfully");
    } catch (error: any) {
      ResponseHandler.error(null, res, error.message || "Failed to retrieve items");
    }
  }

}
