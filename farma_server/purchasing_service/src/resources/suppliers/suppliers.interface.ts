// supplier.interface.ts
export interface Supplier {
  id: string;
  tenant_id: string;
  supplier_code: string;
  name: string;
  company_name?: string | null;
  contact_person?: string | null;
  email?: string | null;
  phone?: string | null;
  mobile?: string | null;
  fax?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string; // default: "Indonesia"
  tax_id?: string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_name?: string | null;
  payment_terms?: string; // default: "Net 30"
  credit_limit?: number; // default: 0
  currency: string; // default: "IDR"
  lead_time_days: number; // default: 7
  minimum_order_amount: number; // default: 0
  discount_percentage: number; // default: 0
  status: "active" | "inactive" | "suspended" | "blacklisted"; // default: "active"
  rating?: number | null;
  notes?: string | null;
  created_by: string;
  last_order_date?: Date | null;
  total_orders: number; // default: 0
  total_amount: number; // default: 0
  created_at?: Date;
  updated_at?: Date;
}
