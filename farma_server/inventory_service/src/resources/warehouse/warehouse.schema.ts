import Joi from "joi";

export const createWarehouseSchema = Joi.object({
  warehouse_code: Joi.string().max(50).required(),
  warehouse_name: Joi.string().max(100).required(),
  tenant_id: Joi.string().uuid().required(),
  address: Joi.string().max(255).optional(),
  phone: Joi.string().max(50).optional(),
  email: Joi.string().email().max(100).optional(),
  capacity: Joi.number().integer().min(0).required(),
  capacity_unit: Joi.string().max(20).required(),
});

export const updateWarehouseSchema = Joi.object({
  warehouse_name: Joi.string().max(100).optional(),
  tenant_id: Joi.string().uuid().optional(),
  address: Joi.string().max(255).optional(),
  phone: Joi.string().max(50).optional(),
  email: Joi.string().email().max(100).optional(),
  capacity: Joi.number().integer().min(0).optional(),
  capacity_unit: Joi.string().max(20).optional(),
});
