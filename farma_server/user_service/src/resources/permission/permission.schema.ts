import Joi from 'joi';

export const initSchema = Joi.object({
  data: Joi.string().required()
});

export const createPermissionSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow(null, ''),
  // created_by: Joi.string().uuid().required()
});

export const updatePermissionSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().allow(null, ''),
  // updated_by: Joi.string().uuid().required()
});

export const idPermissionSchema = Joi.object({
  id: Joi.string().uuid().required()
});
