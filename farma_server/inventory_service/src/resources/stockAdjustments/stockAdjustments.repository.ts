import { Knex } from "knex";
import knex from "../../database/knex";
import { StockAdjustments } from "./stockAdjustments.interface";

export class StockAdjustmentsRepository {
  constructor() {}

  // Define controller methods here

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: any
  ): Promise<{ data: any[]; total: number; page: number; limit: number }> {
    const offset = (page - 1) * limit;
    const query = knex.from("adjustment");

    if(search){
      
    }

    const queryCount = knex
      .count("* as total")
      .from(knex.raw(`(${query.toQuery()}) as x`))
      .first();

    const [data, count] = await Promise.all([
      limit > 0 ? query.limit(limit).offset(offset) : query,
      queryCount,
    ]);

    return { data, total: parseInt(count.total, 10), page, limit };
  }

  async getItemsAdjustment(adjustmentNumber: string) {
    try {
      let query = knex
        .select([
          "adjustment.*",
          knex.raw(`
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'batch_number', stock_adjustments.batch_number,
              'product_id', products.id,
              'product_name', products.name,
              'system_quantity', stock_adjustments.system_quantity,
              'counted_quantity', stock_adjustments.counted_quantity,
              'adjustment_quantity', stock_adjustments.adjustment_quantity
            )
          ) as items
        `),
        ])
        .from("adjustment");

      query.leftJoin(
        "stock_adjustments",
        "stock_adjustments.adjustment_number",
        "adjustment.adjustment_number"
      );
      query.innerJoin(
        "products",
        "products.id",
        "stock_adjustments.product_id"
      );

      if(adjustmentNumber){
        query.where("adjustment.adjustment_number", adjustmentNumber);
      }

      query.groupBy("adjustment.id");

      query.first();

      return query;
    } catch (error) {
      throw error;
    }
  }

  async createAdjustment(
    trx: Knex.Transaction,
    data: Partial<StockAdjustments>
  ) {
    try {
      const [id] = await trx("adjustment").insert(data).returning("id");
      return id;
    } catch (error) {
      throw error;
    }
  }

  async approveAdjustment(
    trx: Knex.Transaction,
    adjustmentId: string,
    approvedBy: string
  ) {
    try {
      const adjustment = await trx("adjustment")
        .where({ id: adjustmentId })
        .first();
      if (!adjustment) throw new Error("Adjustment not found");
      if (adjustment.status === "approved") throw new Error("Adjustment already approved");

      await trx("adjustment").where({ id: adjustmentId }).update({
        status: "approved",
        approved_by: approvedBy,
        approved_at: knex.fn.now(),
        updated_at: knex.fn.now(),
      });

      let stock_adjustments = await trx.from("stock_adjustments").where({
        adjustment_number: adjustment.adjustment_number
      });

      for(let items of stock_adjustments){
        // Update the product stock quantity based on the adjustment
        await trx("product_stocks")
          .where({
            product_id: items.product_id,
            tenant_id: items.tenant_id,
          })
          .increment("quantity", items.adjustment_quantity);
        await trx("product_stocks")
          .where({
            product_id: items.product_id,
            tenant_id: items.tenant_id,
          })
          .update({ last_updated: knex.fn.now() });
      }

      return true;
    } catch (error) {
      throw error;
    }
  }

  async createStockAdjustment(
    trx: Knex.Transaction,
    data: Partial<StockAdjustments>
  ) {
    try {
      const [id] = await trx("stock_adjustments").insert(data).returning("id");
      let checkBatches = await trx("product_batches")
        .where({ product_id: data.product_id, tenant_id: data.tenant_id })
        .first();
      if (!checkBatches)
        throw new Error(
          "No batches found for this product. Please create a batch first."
        );
      await trx("stock_movements").insert({
        tenant_id: data.tenant_id,
        product_id: data.product_id,
        movement_type: "ADJUSTMENT",
        quantity: data.adjustment_quantity,
        unit_cost: checkBatches.unit_cost || 0,
        reference_type: "Stock Adjustment",
        reference_id: id.toString(),
        notes: data.reason || null,
        created_by: data.created_by || null,
      });
      return id;
    } catch (error) {
      throw error;
    }
  }

  async multiCreateStockAdjustments(
    trx: Knex.Transaction,
    data: Partial<StockAdjustments>[]
  ) {
    try {
      console.log(data);
      const ids = await trx("stock_adjustments").insert(data).returning("id");
      // Update the product stock quantity based on the adjustment
      let stock_movements = [];
      for (const adjustment of data) {
        // await trx("product_stocks").where({ product_id: adjustment.product_id, tenant_id: adjustment.tenant_id }).increment("quantity", adjustment.adjustment_quantity);
        // await trx("product_stocks").where({ product_id: adjustment.product_id, tenant_id: adjustment.tenant_id }).update({ updated_at: knex.fn.now() });
        let checkBatches = await trx("product_batches")
          .where({
            product_id: adjustment.product_id,
            tenant_id: adjustment.tenant_id,
          })
          .first();
        if (!checkBatches)
          throw new Error(
            "No batches found for this product. Please create a batch first."
          );
        stock_movements.push({
          tenant_id: adjustment.tenant_id,
          product_id: adjustment.product_id,
          movement_type: "ADJUSTMENT",
          quantity: adjustment.adjustment_quantity,
          unit_cost: checkBatches.unit_cost || 0,
          reference_type: "stock_adjustments",
          reference_id: ids[0].id.toString(),
          notes: adjustment.reason || null,
          created_by: adjustment.created_by || null,
        });
      }
      await trx("stock_movements").insert(stock_movements);
      return ids;
    } catch (error) {
      throw error;
    }
  }

  async getStockAdjustmentById(id: number): Promise<StockAdjustments | null> {
    const record = await knex("stock_adjustments").where({ id }).first();
    return record || null;
  }
}
