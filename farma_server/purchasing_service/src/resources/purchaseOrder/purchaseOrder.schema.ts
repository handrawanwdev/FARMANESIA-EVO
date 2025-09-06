import Joi from "joi";

export const createPurchaseOrderSchema = Joi.object({
  tenant_id: Joi.string().uuid().required(),
  order_number: Joi.string().required(),
  supplier_id: Joi.string().uuid().required(),
  order_date: Joi.date().required(),
  expected_date: Joi.date().allow(null),
  items: Joi.array().items(
    Joi.object({
      product_id: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).required(),
      unit_price: Joi.number().precision(2).required(),
    })
  ),
});

export const updatePurchaseOrderSchema = Joi.object({
  supplier_id: Joi.string().uuid(),
  order_date: Joi.date(),
  expected_date: Joi.date().allow(null),
  status: Joi.string().valid("shipped", "partial", "completed", "returned"),
  payment_status: Joi.string().valid("unpaid", "partial", "paid"),
  return_status: Joi.string().valid("none", "partial", "full"),
  notes: Joi.string().allow("", null),
  items: Joi.array().items(
    Joi.object({
      product_id: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).required(),
      unit_price: Joi.number().precision(2).required(),
    })
  ),
});

export const approvePurchaseOrderSchema = Joi.object({
  approval_notes: Joi.string().allow("", null),
});
