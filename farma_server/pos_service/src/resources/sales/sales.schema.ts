import Joi from 'joi';

export const SaleItemSchema = Joi.object({
  product_id: Joi.string().uuid().required(),
  quantity: Joi.number().integer().min(1).required(),
  unit_price: Joi.number().precision(2).required(),
  total_price: Joi.number().precision(2).required(),
});

export const SaleSchema = Joi.object({
  customer_id: Joi.string().uuid().optional(),
  total_amount: Joi.number().precision(2).required(),
  subtotal: Joi.number().precision(2).required(),
  discount: Joi.number().precision(2).min(0).optional(),
  tax: Joi.number().precision(2).min(0).optional(),
  sale_date: Joi.date().optional(),
  payment_method: Joi.string().valid('cash', 'credit_card', 'debit_card', 'virtual_account', 'qris', 'e-wallet').required(),
  items: Joi.array().items(SaleItemSchema).min(1).required(),
});

export const SalesInventoryQuerySchema = Joi.object({
  search: Joi.string().optional(),
  status_expiry: Joi.string().valid('safe', 'warning', 'danger', 'expiry').optional(),
});
