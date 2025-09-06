export interface PurchaseOrderItem {
  id?: string;
  purchase_order_id?: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface PurchaseOrder {
  id?: string;
  tenant_id: string;
  supplier_id: string;
  order_number: string;
  order_date: string;
  expected_date?: string;
  invoice_number?: string;
  notes?: string;
  status?: "draft" | "submitted" | "received" | "cancelled";
  payment_status?: "unpaid" | "partial" | "paid";
  return_status?: "none" | "partial" | "full";
  created_by?: string;
  items?: PurchaseOrderItem[];
  created_at?: Date;
  updated_at?: Date;
}

export interface PurchaseOrderApproval {
  id?: string;
  purchase_order_id: string;
  approved_by: string;
  approval_date: Date;
  notes?: string;
  created_at?: Date;
  updated_at?: Date;
}
