import Joi from "joi";

export const createDrugRegulationSchema = Joi.object({
  product_id: Joi.string().uuid().required(),
  drug_class: Joi.string().required(),
  requirements: Joi.string().allow(null, ""),
  storage_requirements: Joi.string().allow(null, ""),
  requires_prescription: Joi.boolean().default(false),
  is_active: Joi.boolean().default(true),
});

export const updateDrugRegulationSchema = Joi.object({
  product_id: Joi.string().uuid(),
  drug_class: Joi.string(),
  requirements: Joi.string().allow(null, ""),
  storage_requirements: Joi.string().allow(null, ""),
  requires_prescription: Joi.boolean(),
  is_active: Joi.boolean(),
});
