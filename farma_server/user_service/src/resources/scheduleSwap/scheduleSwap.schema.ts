import Joi from 'joi';

export const scheduleSwapSchema = Joi.object({
  requester_id: Joi.string().uuid().required(),
  requested_user_id: Joi.string().uuid().required(),
  original_shift: Joi.string().uuid().required(),
  requested_shift: Joi.string().uuid().required(),
  reason: Joi.string().optional(),
  status: Joi.string().valid('pending', 'approved', 'rejected').default('pending'),
});

export const scheduleSwapUpdateSchema = Joi.object({
  original_shift: Joi.string().uuid().optional(),
  requested_shift: Joi.string().uuid().optional(),
  reason: Joi.string().optional(),
  status: Joi.string().valid('pending', 'approved', 'rejected').optional(),
});

export const scheduleSwapIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});
