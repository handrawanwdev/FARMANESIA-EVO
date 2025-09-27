// promotion.schema.ts
import Joi from "joi";

export const createPromotionSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().optional(),
  discount_type: Joi.string()
    .valid("percentage", "nominal", "buy_x_get_y", "bundle")
    .required(),
  discount_value: Joi.number().min(0).required(),
  min_purchase: Joi.number().min(0).required(),
  max_discount: Joi.number().min(0).required(),
  start_date: Joi.date().required(),
  end_date: Joi.date().required(),
  status: Joi.string().valid("active", "inactive").optional(),

  // Buy X Get Y
  buy_x_get_y: Joi.object({
    buy_quantity: Joi.number().min(1).required(),
    free_quantity: Joi.number().min(1).required(),
    // optional array of product IDs
    // products: Joi.array().items(Joi.string().uuid()).min(1).required(),
  }).when("discount_type", { is: "buy_x_get_y", then: Joi.required() }),

  // Bundle Products
  bundle_products: Joi.array()
    .items(
      Joi.object({
        product_id: Joi.string().uuid().required(),
        min_quantity: Joi.number().min(1).required(),
        max_quantity: Joi.number().min(1).required(),
        bundle_discount_type: Joi.string()
          .valid("percentage", "nominal")
          .required(),
        bundle_discount_value: Joi.number().min(0).required(),
      })
    )
    .when("discount_type", { is: "bundle", then: Joi.required() })
    .optional(),
});

export const updatePromotionSchema = createPromotionSchema.fork(
  Object.keys(createPromotionSchema.describe().keys),
  (schema) => schema.optional()
);

export const promotionIdParamSchema = Joi.object({
  id: Joi.string().uuid().required(),
});
