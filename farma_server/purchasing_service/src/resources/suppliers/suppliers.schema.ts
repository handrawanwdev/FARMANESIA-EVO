// supplier.schema.ts
import Joi from "joi";

export const createSupplierSchema = Joi.object({
  tenantId: Joi.string().uuid().required(),
  supplierCode: Joi.string().max(50).required(),
  name: Joi.string().max(255).required(),
  companyName: Joi.string().allow(null, ""),
  contactPerson: Joi.string().allow(null, ""),
  email: Joi.string().email().allow(null, ""),
  phone: Joi.string().allow(null, ""),
  mobile: Joi.string().allow(null, ""),
  fax: Joi.string().allow(null, ""),
  website: Joi.string().allow(null, ""),
  address: Joi.string().allow(null, ""),
  city: Joi.string().allow(null, ""),
  state: Joi.string().allow(null, ""),
  postalCode: Joi.string().allow(null, ""),
  country: Joi.string().default("Indonesia"),
  taxId: Joi.string().allow(null, ""),
  bankName: Joi.string().allow(null, ""),
  bankAccountNumber: Joi.string().allow(null, ""),
  bankAccountName: Joi.string().allow(null, ""),
  paymentTerms: Joi.string().default("Net 30"),
  creditLimit: Joi.number().precision(2).default(0),
  currency: Joi.string().length(3).default("IDR"),
  leadTimeDays: Joi.number().integer().default(7),
  minimumOrderAmount: Joi.number().precision(2).default(0),
  discountPercentage: Joi.number().precision(2).default(0),
  status: Joi.string().valid("active", "inactive", "suspended", "blacklisted").default("active"),
  rating: Joi.number().precision(2).allow(null),
  notes: Joi.string().allow(null, ""),
  createdBy: Joi.string().uuid().required(),
  lastOrderDate: Joi.date().allow(null),
  totalOrders: Joi.number().integer().default(0),
  totalAmount: Joi.number().precision(2).default(0),
});

export const updateSupplierSchema = createSupplierSchema.fork(
  ["tenantId", "supplierCode", "name", "createdBy"],
  (schema) => schema.optional()
);
