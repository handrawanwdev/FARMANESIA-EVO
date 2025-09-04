// supplier.interface.ts
export interface Supplier {
  id: string;
  tenantId: string;
  supplierCode: string;
  name: string;
  companyName?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  fax?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  taxId?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountName?: string;
  paymentTerms?: string;
  creditLimit?: number;
  currency: string;
  leadTimeDays: number;
  minimumOrderAmount: number;
  discountPercentage: number;
  status: "active" | "inactive" | "suspended" | "blacklisted";
  rating?: number;
  notes?: string;
  createdBy: string;
  lastOrderDate?: Date;
  totalOrders: number;
  totalAmount: number;
  createdAt?: Date;
  updatedAt?: Date;
}
