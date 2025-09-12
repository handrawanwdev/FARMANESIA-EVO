import Joi from 'joi';

export const createCustomerSchema = Joi.object({
  full_name: Joi.string().max(255).required(),
  email: Joi.string().email().max(255).optional(),
  phone: Joi.string().max(20).optional(),
  address: Joi.string().max(500).optional(),
  customer_groups_id: Joi.string().uuid().required(),
});