// productPackaging.schema.ts
import Joi from "joi";

export const createProductPackagingSchema = Joi.object({
  product_id: Joi.string().uuid().required(),
  parent_id: Joi.string().uuid().allow(null),
  name: Joi.string().max(100).required(),
  code: Joi.string().max(20).required(),
  quantity: Joi.number().integer().min(1).default(1),
  is_primary: Joi.boolean().default(false),
});

export const updateProductPackagingSchema = Joi.object({
  product_id: Joi.string().uuid(),
  parent_id: Joi.string().uuid().allow(null),
  name: Joi.string().max(100),
  code: Joi.string().max(20),
  quantity: Joi.number().integer().min(1),
  is_primary: Joi.boolean(),
});
