import Joi from 'joi';

export const scheduleSwapSchema = Joi.object({
  requester_id: Joi.string().uuid().required(),
  requester_schedule_id: Joi.string().uuid().required(),
  target_schedule_id: Joi.string().uuid().required(),
  target_employee_id: Joi.string().uuid().required(),
  reason: Joi.string().optional(),
  status: Joi.string().valid('pending', 'approved', 'rejected').default('pending'),
});

export const scheduleSwapUpdateSchema = Joi.object({
  target_schedule_id: Joi.string().uuid().optional(),
  target_employee_id: Joi.string().uuid().optional(),
  reason: Joi.string().optional(),
  status: Joi.string().valid('pending', 'approved', 'rejected').optional(),
});

export const scheduleSwapIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});
