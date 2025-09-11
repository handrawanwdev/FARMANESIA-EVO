import Joi from 'joi';

export const shiftChangeSchema = Joi.object({
  id: Joi.string().uuid().optional(),
  open_time: Joi.date().required(),
  close_time: Joi.date().optional(),
  opening_cash: Joi.number().required(),
  closing_cash: Joi.number().optional(),
  opened_by: Joi.string().uuid().required(),
  closed_by: Joi.string().uuid().optional(),
  handover_to: Joi.string().uuid().optional(),
  notes: Joi.string().max(500).optional(),
});

export const shiftChangeUpdateSchema = Joi.object({
  close_time: Joi.date().required(),
  closing_cash: Joi.number().required(),
  closed_by: Joi.string().uuid().required(),
  handover_to: Joi.string().uuid().optional(),
  notes: Joi.string().max(500).optional(),
});