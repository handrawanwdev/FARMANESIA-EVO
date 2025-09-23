// voucher_promotion.schema.ts
import Joi from "joi";

export const createVoucherSchema = Joi.object({
  code: Joi.string().required(),
  category: Joi.string().optional(),
  discount_type: Joi.string().valid("percentage", "nominal").required(),
  discount_value: Joi.number().min(0).required(),
  min_purchase: Joi.number().min(0).required(),
  max_discount: Joi.number().min(0).required(),
  valid_until: Joi.date().required(),
});

export const updateVoucherSchema = Joi.object({
  code: Joi.string().optional(),
  category: Joi.string().optional(),
  discount_type: Joi.string().valid("percentage", "nominal").optional(),
  discount_value: Joi.number().min(0).optional(),
  min_purchase: Joi.number().min(0).optional(),
  max_discount: Joi.number().min(0).optional(),
  valid_until: Joi.date().optional(),
});

export const voucherIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});
