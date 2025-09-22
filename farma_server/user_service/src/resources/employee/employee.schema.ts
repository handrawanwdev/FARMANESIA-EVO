import Joi from 'joi';

export const EmployeeSchema = Joi.object({
  id: Joi.string().uuid(),
  full_name: Joi.string().max(150).required(),
  role: Joi.string().max(100).required(),
  placement: Joi.string().max(150).optional().allow(null, ''),
  is_multi_branch: Joi.boolean().default(false),
  email: Joi.string().email().max(150).required(),
  phone_number: Joi.string().max(20).optional().allow(null, ''),
  username: Joi.string().max(100).required(),
  password: Joi.string().required(),
  branches: Joi.array().items(Joi.object({
    branch_id: Joi.string().uuid().required(),
  })).optional(),
  created_at: Joi.date(),
  updated_at: Joi.date(),
});

export const EmployeeUpdateSchema = Joi.object({
  full_name: Joi.string().max(150).optional(),
  role: Joi.string().max(100).optional(),
  placement: Joi.string().max(150).optional().allow(null, ''),
  is_multi_branch: Joi.boolean().optional(),
  email: Joi.string().email().max(150).optional(),
  phone_number: Joi.string().max(20).optional().allow(null, ''),
  username: Joi.string().max(100).optional(),
  password: Joi.string().optional(),
  branches: Joi.array().items(Joi.object({
    branch_id: Joi.string().uuid().required(),
  })).optional(),
}).min(1);

export const EmployeeQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

export const EmployeeIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});
