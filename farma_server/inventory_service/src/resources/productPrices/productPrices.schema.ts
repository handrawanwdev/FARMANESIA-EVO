import Joi from "joi";

export const createProductPriceSchema = Joi.object({
  product_id: Joi.string().uuid().required(),
  customer_group_id: Joi.string().uuid().required(),
  base_price: Joi.number().positive().required(),
  discount_percent: Joi.number().min(0).max(100).default(0),
});

export const updateProductPriceSchema = Joi.object({
  product_id: Joi.string().uuid(),
  customer_group_id: Joi.string().uuid(),
  base_price: Joi.number().positive(),
  discount_percent: Joi.number().min(0).max(100),
});
