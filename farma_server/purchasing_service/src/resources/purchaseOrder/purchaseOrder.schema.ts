import Joi from "joi";

export const createPurchaseOrderSchema = Joi.object({
  tenant_id: Joi.string().uuid().required(),
  order_number: Joi.string().required(),
  supplier_id: Joi.string().uuid().required(),
  order_date: Joi.date().required(),
  expected_delivery_date: Joi.date().allow(null),
  status: Joi.string().valid("draft", "submitted", "received", "cancelled").default("draft"),
  items: Joi.array().items(
    Joi.object({
      product_id: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).required(),
      unit_price: Joi.number().precision(2).required(),
    })
  ),
});

export const updatePurchaseOrderSchema = Joi.object({
  order_number: Joi.string(),
  supplier_id: Joi.string().uuid(),
  order_date: Joi.date(),
  expected_delivery_date: Joi.date().allow(null),
  status: Joi.string().valid("draft", "submitted", "received", "cancelled"),
  items: Joi.array().items(
    Joi.object({
      product_id: Joi.string().uuid().required(),
      quantity: Joi.number().integer().min(1).required(),
      unit_price: Joi.number().precision(2).required(),
    })
  ),
});
