// role.schema.ts
import Joi from "joi";

export const createRoleSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow(null, ""),
});

export const updateRoleSchema = Joi.object({
  name: Joi.string(),
  description: Joi.string().allow(null, ""),
});
