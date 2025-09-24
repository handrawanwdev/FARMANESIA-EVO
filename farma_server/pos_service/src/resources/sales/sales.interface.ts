export interface Sales {
  // Define interface properties here
  id: string;
  tenant_id: string;
  invoice_number: string;
  sale_date: Date;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  payment_method: string;
  status: string;
  customer_id?: string | null;
  employee_id: string;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface SaleItems {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  discount: number;
  total_price: number;
  batch_number?: string | null;  // <--- tambah ini
  expiry_date?: Date | null;     // <--- tambah ini
  created_at: Date;
  updated_at: Date;
}
