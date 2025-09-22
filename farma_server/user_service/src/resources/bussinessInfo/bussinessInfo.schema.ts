import Joi from "joi";

export const businessInfoSchema = Joi.object({
  name: Joi.string().max(200).required(),
  npwp: Joi.string().max(50).optional().allow(null),
  address: Joi.string().required(),
  phone: Joi.string().max(30).required(),
  email: Joi.string().email().max(150).required(),
  website: Joi.string().uri().max(150).optional().allow(null),
  currency: Joi.string().max(50).optional().default("Rupiah (Rp)"),
  language: Joi.string().max(50).optional().default("id"),
  timezone: Joi.string().max(100).optional().default("Asia/Jakarta"),
  theme: Joi.string().max(50).optional().default("Merah-Oranye"),
});


export const createBusinessInfoSchema = businessInfoSchema;

export const updateBusinessInfoSchema = businessInfoSchema;