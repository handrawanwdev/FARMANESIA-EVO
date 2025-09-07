import Joi from "joi";

export const createManufactureSchema = Joi.object({
  name: Joi.string().max(50).required(),
  tenant_id: Joi.string().uuid().optional(),
  capacity: Joi.number().integer().min(0).required(),
});

export const updateManufactureSchema = Joi.object({
  name: Joi.string().max(100).optional(),
  tenant_id: Joi.string().uuid().optional(),
  capacity: Joi.number().integer().min(0).optional(),
});
