// product.schema.ts
import Joi from "joi";

export const createProductSchema = Joi.object({
  name: Joi.string().required(),
  sku: Joi.string().optional(),
  description: Joi.string().allow(null, ""),
  category: Joi.string().required(),
  categoryColor: Joi.string().allow(null, ""),
  price: Joi.number().required(),
  stock: Joi.number().default(0),
  unit: Joi.string().allow(null, ""),
  location: Joi.string().allow(null, ""),
  expiry: Joi.date().allow(null),
  supplier: Joi.string().allow(null, ""),
  supplierId: Joi.string().uuid().allow(null),
  reorderPoint: Joi.number().default(0),
  image: Joi.string().allow(null, ""),
  isTooling: Joi.boolean().default(false),
  composition: Joi.string().allow(null, ""),
  tenantId: Joi.string().uuid().allow(null),
  isActive: Joi.boolean().default(true),
});

export const updateProductSchema = Joi.object({
  name: Joi.string(),
  sku: Joi.string(),
  description: Joi.string().allow(null, ""),
  category: Joi.string(),
  categoryColor: Joi.string().allow(null, ""),
  price: Joi.number(),
  stock: Joi.number(),
  unit: Joi.string().allow(null, ""),
  location: Joi.string().allow(null, ""),
  expiry: Joi.date().allow(null),
  supplier: Joi.string().allow(null, ""),
  supplierId: Joi.string().uuid().allow(null),
  reorderPoint: Joi.number(),
  image: Joi.string().allow(null, ""),
  isTooling: Joi.boolean(),
  composition: Joi.string().allow(null, ""),
  tenantId: Joi.string().uuid().allow(null),
  isActive: Joi.boolean(),
});
