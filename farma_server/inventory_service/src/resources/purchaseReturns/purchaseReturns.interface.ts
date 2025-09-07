export interface PurchaseReturns {
  id?: string;
  tenant_id: string;
  supplier_id: string;
  reference_number: string;
  delivery_order_number?: string | null;
  invoice_number?: string | null;
  return_date: Date;
  type_return?: string | null;
  status?: "DRAFT" | "RECEIVED" | "COMPLETED" | "CANCELLED";
  notes?: string | null;
  created_by?: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface PurchaseReturnsItem {
  id?: string;
  purchase_return_id: string;
  product_id: string;
  batch_number?: string | null;
  expiry_date?: Date | null;
  quantity: number;
  unit_cost?: number | null;
  reason?: string | null;
}
