// supplier.schema.ts
import Joi from "joi";

export const createSupplierSchema = Joi.object({
  tenant_id: Joi.string().uuid().required(),
  supplier_code: Joi.string().max(50).required(),
  name: Joi.string().max(255).required(),
  company_name: Joi.string().allow(null, ""),
  contact_person: Joi.string().allow(null, ""),
  email: Joi.string().email().allow(null, ""),
  phone: Joi.string().allow(null, ""),
  mobile: Joi.string().allow(null, ""),
  fax: Joi.string().allow(null, ""),
  website: Joi.string().allow(null, ""),
  address: Joi.string().allow(null, ""),
  city: Joi.string().allow(null, ""),
  state: Joi.string().allow(null, ""),
  postal_code: Joi.string().allow(null, ""),
  country: Joi.string().default("Indonesia"),
  tax_id: Joi.string().allow(null, ""),
  bank_name: Joi.string().allow(null, ""),
  bank_account_number: Joi.string().allow(null, ""),
  bank_account_name: Joi.string().allow(null, ""),
  payment_terms: Joi.string().default("Net 30"),
  credit_limit: Joi.number().precision(2).default(0),
  currency: Joi.string().length(3).default("IDR"),
  lead_time_days: Joi.number().integer().default(7),
  minimum_order_amount: Joi.number().precision(2).default(0),
  discount_percentage: Joi.number().precision(2).default(0),
  status: Joi.string().valid("active", "inactive", "suspended", "blacklisted").default("active"),
  rating: Joi.number().precision(2).allow(null),
  notes: Joi.string().allow(null, ""),
  created_by: Joi.string().uuid().required(),
  last_order_date: Joi.date().allow(null),
  total_orders: Joi.number().integer().default(0),
  total_amount: Joi.number().precision(2).default(0)
});

export const updateSupplierSchema = createSupplierSchema.fork(
  ["tenant_id", "supplier_code", "name", "created_by"],
  (schema) => schema.optional()
);
