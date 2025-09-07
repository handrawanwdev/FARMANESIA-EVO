import Joi from "joi";

export const createRackSchema = Joi.object({
  rack_code: Joi.string().max(50).required(),
  rack_name: Joi.string().max(100).required(),
  warehouse_id: Joi.string().uuid().required(),
  floor_number: Joi.number().integer().min(0).required(),
  capacity: Joi.number().integer().min(0).required(),
});

export const updateRackSchema = Joi.object({
  rack_name: Joi.string().max(100).optional(),
  floor_number: Joi.number().integer().min(0).optional(),
  capacity: Joi.number().integer().min(0).optional(),
});
