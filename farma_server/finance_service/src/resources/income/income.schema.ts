import Joi from "joi";

export const createIncomeSchema = Joi.object({
  description: Joi.string().max(255).required(),
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  amount: Joi.number().precision(2).required(),
  reference: Joi.string().max(100).optional(),
  note: Joi.string().optional(),
  category_id: Joi.string().uuid().optional(),
  payment_method: Joi.string().valid("cash", "credit_card", "bank_transfer", "other").required(),
  receipt_file: Joi.string().optional()
});

export const updateIncomeSchema = Joi.object({
  description: Joi.string().max(255).optional(),
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
  amount: Joi.number().precision(2).optional(),
  reference: Joi.string().max(100).optional(),
  note: Joi.string().optional(),
  category_id: Joi.string().uuid().optional(),
  payment_method: Joi.string().valid("cash", "credit_card", "bank_transfer", "other").optional(),
  receipt_file: Joi.string().optional()
});
