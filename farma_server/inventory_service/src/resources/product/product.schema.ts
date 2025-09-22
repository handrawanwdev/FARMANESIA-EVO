// product.schema.ts
import Joi from "joi";

// Sub-schema
const packagingLevelSchema = Joi.object({
  name: Joi.string().optional(),
  quantity: Joi.number().integer().optional(),
});

const drugRegulationSchema = Joi.object({
  drug_class: Joi.string().required(),
  requirements: Joi.string().optional(),
  storage_requirements: Joi.string().optional(),
  requires_prescription: Joi.boolean().required(),
  is_active: Joi.boolean().required(),
  created_at: Joi.date().optional(),
  updated_at: Joi.date().optional(),
});

// Schema untuk create
export const createProductSchema = Joi.object({
  tenant_id: Joi.string().uuid().required(),
  name: Joi.string().required(),
  sku: Joi.string().required(),
  barcode: Joi.string().optional(),
  brand: Joi.string().optional(),
  product_type: Joi.string().optional(),
  description: Joi.string().optional(),
  image_url: Joi.string().uri().optional(),
  category_id: Joi.string().uuid().optional(),
  manufacture_id: Joi.string().uuid().optional(),
  supplier_id: Joi.string().uuid().optional(),
  min_stock: Joi.number().integer().required(),
  max_stock: Joi.number().integer().required(),
  buffer_stock: Joi.number().integer().required(),
  rack_id: Joi.string().uuid().required(),
  unit: Joi.string().required(),
  requires_batch: Joi.boolean().optional(),
  requires_expiry: Joi.boolean().optional(),
  buy_price: Joi.number().precision(2).required(),
  sell_price: Joi.number().precision(2).required(),
  is_active: Joi.boolean().optional(),
  packaging_primary: packagingLevelSchema.optional(),
  packaging_secondary: packagingLevelSchema.optional(),
  packaging_tertiary: packagingLevelSchema.optional(),
  drug_regulations: drugRegulationSchema.optional(),
  product_prices: Joi.array().items(Joi.object({
    product_id: Joi.string().uuid().required(),
    customer_group_id: Joi.string().uuid().required(),
    base_price: Joi.number().precision(2).required(),
    discount_percent: Joi.number().precision(2).required(),
    final_price: Joi.number().precision(2).required(),
    is_active: Joi.boolean().optional(),
    created_at: Joi.date().optional(),
    updated_at: Joi.date().optional(),
  })).optional(),
});

// Schema untuk update
export const updateProductSchema = Joi.object({
  tenant_id: Joi.string().uuid().optional(),
  name: Joi.string().optional(),
  sku: Joi.string().optional(),
  barcode: Joi.string().optional(),
  brand: Joi.string().optional(),
  product_type: Joi.string().optional(),
  description: Joi.string().optional(),
  image_url: Joi.string().uri().optional(),
  category_id: Joi.string().uuid().optional(),
  manufacture_id: Joi.string().uuid().optional(),
  supplier_id: Joi.string().uuid().optional(),
  min_stock: Joi.number().integer().optional(),
  max_stock: Joi.number().integer().optional(),
  buffer_stock: Joi.number().integer().optional(),
  // rack_id: Joi.string().uuid().required(),
  unit: Joi.string().optional(),
  requires_batch: Joi.boolean().optional(),
  requires_expiry: Joi.boolean().optional(),
  buy_price: Joi.number().precision(2).optional(),
  sell_price: Joi.number().precision(2).optional(),
  is_active: Joi.boolean().optional(),
  packaging_primary: packagingLevelSchema.optional(),
  packaging_secondary: packagingLevelSchema.optional(),
  packaging_tertiary: packagingLevelSchema.optional(),
  drug_regulations: drugRegulationSchema.optional(),
  product_prices: Joi.array().items(Joi.object({
    product_id: Joi.string().uuid().required(),
    customer_group_id: Joi.string().uuid().required(),
    base_price: Joi.number().precision(2).required(),
    discount_percent: Joi.number().precision(2).required(),
    final_price: Joi.number().precision(2).required(),
    is_active: Joi.boolean().optional(),
    created_at: Joi.date().optional(),
    updated_at: Joi.date().optional(),
  })).optional(),
});
