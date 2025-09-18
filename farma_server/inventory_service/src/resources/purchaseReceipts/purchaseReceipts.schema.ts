import Joi from "joi";

export const createReceiptSchema = Joi.object({
  tenant_id: Joi.string().uuid().required(),
  supplier_id: Joi.string().uuid().required(),
  purchase_order_id: Joi.string().uuid().required(),
  reference_number: Joi.string().required(),
  delivery_order_number: Joi.string().optional(),
  invoice_number: Joi.string().optional(),
  invoice_date: Joi.date().optional(),
  receipt_date: Joi.date().required(),
  status: Joi.string().valid("DRAFT", "RECEIVED", "COMPLETED", "CANCELLED").default("DRAFT"),
  notes: Joi.string().optional(),
  created_by: Joi.string().uuid().optional(),
});

export const updateReceiptSchema = Joi.object({
  supplier_id: Joi.string().uuid().optional(),
  purchase_order_id: Joi.string().uuid().optional(),
  delivery_order_number: Joi.string().optional(),
  invoice_number: Joi.string().optional(),
  invoice_date: Joi.date().optional(),
  receipt_date: Joi.date().optional(),
  status: Joi.string().valid("DRAFT", "RECEIVED", "COMPLETED", "CANCELLED"),
  notes: Joi.string().optional(),
});

export const createReceiptItemSchema = Joi.object({
  purchase_receipt_id: Joi.string().uuid().required(),
  product_id: Joi.string().uuid().required(),
  batch_number: Joi.string().optional(),
  expiry_date: Joi.date().optional(),
  quantity: Joi.number().integer().positive().required(),
  unit_cost: Joi.number().precision(2).optional(),
  reason: Joi.string().optional(),
});

export const searchReceiptSchema = Joi.object({
  tenant_id: Joi.string().uuid().optional(),
  supplier_id: Joi.string().uuid().optional(),
  purchase_order_id: Joi.string().uuid().optional(),
  reference_number: Joi.string().optional(),
  status: Joi.string().valid("DRAFT", "RECEIVED", "COMPLETED", "CANCELLED").optional(),
  date_from: Joi.date().optional(),
  date_to: Joi.date().optional(),
  date_type: Joi.string().valid("CURRENT_MONTH", "LAST_MONTH", "CURRENT_YEAR", "LAST_YEAR", "TODAY", "YESTERDAY", "LAST_7_DAYS").optional(),
});

