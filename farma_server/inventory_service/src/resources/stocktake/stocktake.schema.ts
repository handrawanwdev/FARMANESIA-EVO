import Joi from "joi";

export const createStocktakeSchema = Joi.object({
  tenant_id: Joi.string().uuid().required(),
  name: Joi.string().required(),
  status: Joi.string()
    .valid("scheduled", "in_progress", "completed", "cancelled")
    .default("scheduled"),
  scheduled_date: Joi.date().optional(),
  created_by: Joi.string().uuid().optional(),
});

export const updateStocktakeSchema = Joi.object({
  name: Joi.string().optional(),
  status: Joi.string().valid("scheduled", "in_progress", "completed", "cancelled"),
  scheduled_date: Joi.date().optional(),
  completed_date: Joi.date().optional(),
  approved_by: Joi.string().uuid().optional(),
});

// ITEMS
export const createStocktakeItemSchema = Joi.object({
  stocktake_id: Joi.string().uuid().required(),
  product_id: Joi.string().uuid().required(),
  racks_id: Joi.string().uuid().optional(),
  system_stock: Joi.number().integer().default(0),
  counted_stock: Joi.number().integer().default(0),
  variance: Joi.number().integer().default(0),
  unit_cost: Joi.number().precision(2).default(0),
  variance_value: Joi.number().precision(2).default(0),
  batch_number: Joi.string().optional(),
  expiry_date: Joi.date().optional(),
  notes: Joi.string().optional(),
  counted_by: Joi.string().uuid().optional(),
});
export const multipleCreateStocktakeItemSchema = Joi.object({
  items: Joi.array().items(createStocktakeItemSchema).required()
});

export const updateStocktakeItemSchema = Joi.object({
  racks_id: Joi.string().uuid().optional(),
  system_stock: Joi.number().integer().optional(),
  counted_stock: Joi.number().integer().optional(),
  variance: Joi.number().integer().optional(),
  unit_cost: Joi.number().precision(2).optional(),
  variance_value: Joi.number().precision(2).optional(),
  batch_number: Joi.string().optional(),
  expiry_date: Joi.date().optional(),
  notes: Joi.string().optional(),
  counted_by: Joi.string().uuid().optional(),
  counted_at: Joi.date().optional(),
});
