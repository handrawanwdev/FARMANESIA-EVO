import Joi, { allow } from 'joi';

export const shiftChangeSchema = Joi.object({
  open_time: Joi.date().required(),
  // close_time: Joi.date().allow(null).optional(),
  opening_cash: Joi.number().required(),
  // closing_cash: Joi.number().allow(null).optional(),
  opened_by: Joi.string().uuid().required(),
  // closed_by: Joi.string().uuid().allow(null).optional(),
  // handover_to: Joi.string().uuid().optional(),
  notes: Joi.string().max(500).optional(),
});

export const shiftChangeUpdateSchema = Joi.object({
  close_time: Joi.date().required(),
  closing_cash: Joi.number().required(),
  closed_by: Joi.string().uuid().required(),
  handover_to: Joi.string().uuid().optional(),
  notes: Joi.string().max(500).optional(),
});