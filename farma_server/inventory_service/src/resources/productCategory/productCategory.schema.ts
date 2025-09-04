import Joi from "joi";

export const createProductCategorySchema = Joi.object({
  tenant_id: Joi.string().uuid().required(),
  name: Joi.string().max(255).required(),
  description: Joi.string().max(500).allow(null, ""),
  parent_id: Joi.string().uuid().allow(null),
  is_active: Joi.boolean().default(true),
});

export const updateProductCategorySchema = Joi.object({
  tenant_id: Joi.string().uuid(),
  name: Joi.string().max(255),
  description: Joi.string().max(500).allow(null, ""),
  parent_id: Joi.string().uuid().allow(null),
  is_active: Joi.boolean(),
});
