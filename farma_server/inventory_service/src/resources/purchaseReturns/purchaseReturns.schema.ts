import Joi from "joi";

export const createReturnSchema = Joi.object({
  tenant_id: Joi.string().uuid().required(),
  supplier_id: Joi.string().uuid().required(),
  reference_number: Joi.string().required(),
  invoice_number: Joi.string().optional(),
  return_date: Joi.date().required(),
  type_return: Joi.string().optional(),
  status: Joi.string().valid("DRAFT", "SENT", "COMPLETED", "CANCELLED").default("DRAFT"),
  notes: Joi.string().optional(),
  created_by: Joi.string().uuid().optional(),
});

export const updateReturnSchema = Joi.object({
  supplier_id: Joi.string().uuid().optional(),
  invoice_number: Joi.string().optional(),
  return_date: Joi.date().optional(),
  type_return: Joi.string().optional(),
  status: Joi.string().valid("DRAFT", "SENT", "COMPLETED", "CANCELLED"),
  notes: Joi.string().optional(),
});

export const createReturnItemSchema = Joi.object({
  purchase_return_id: Joi.string().uuid().required(),
  product_id: Joi.string().uuid().required(),
  batch_number: Joi.string().optional(),
  quantity: Joi.number().integer().positive().required(),
  unit_cost: Joi.number().precision(2).optional(),
  reason: Joi.string().optional(),
});

export const searchReturnSchema = Joi.object({
  tenant_id: Joi.string().uuid().optional(),
  supplier_id: Joi.string().uuid().optional(),
  reference_number: Joi.string().optional(),
  status: Joi.string().valid("DRAFT", "SENT", "COMPLETED", "CANCELLED").optional(),
  date_from: Joi.date().optional(),
  date_to: Joi.date().optional(),
  date_type: Joi.string().valid("CURRENT_MONTH", "LAST_MONTH", "CURRENT_YEAR", "LAST_YEAR", "TODAY", "YESTERDAY", "LAST_7_DAYS").optional(),
});
