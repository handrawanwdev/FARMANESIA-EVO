import Joi from "joi";

export const stockCreateAdjustmentsSchema = Joi.object({
  id: Joi.string().optional(),
  tenant_id: Joi.string().required(),
  product_id: Joi.string().required(),
  batch_number: Joi.string().required(),
  system_quantity: Joi.number().integer().required(),
  counted_quantity: Joi.number().integer().required(),
  adjustment_quantity: Joi.number().integer().required(),
  adjustment_type: Joi.string().valid("increase", "decrease").required(),
  reason: Joi.string().required(),
  created_at: Joi.date().optional(),
});

export const stockAdjustmentsUpdateSchema = Joi.object({
  id: Joi.string().optional(),
  tenant_id: Joi.string().optional(),
  product_id: Joi.string().optional(),
  batch_number: Joi.string().optional(),
  system_quantity: Joi.number().integer().optional(),
  counted_quantity: Joi.number().integer().optional(),
  adjustment_quantity: Joi.number().integer().optional(),
  adjustment_type: Joi.string().valid("increase", "decrease").optional(),
  reason: Joi.string().optional(),
  created_at: Joi.date().optional(),
});

export const AdjustmentSchema = Joi.object({
  id: Joi.string().optional(),
  tenant_id: Joi.string().required(),
  adjustment_number: Joi.string().required(),
  adjustment_date: Joi.date().required(),
  created_by: Joi.string().required(),
  approved_by: Joi.string().optional(),
  status: Joi.string().valid("draft", "approved", "rejected").required(),
  notes: Joi.string().optional(),
  items: Joi.array().items(stockCreateAdjustmentsSchema),
  created_at: Joi.date().optional(),
  updated_at: Joi.date().optional(),
});
