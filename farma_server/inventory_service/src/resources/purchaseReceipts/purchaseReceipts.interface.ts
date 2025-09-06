export interface PurchaseReceipt {
  id?: string;
  tenant_id: string;
  supplier_id: string;
  purchase_order_id?: string | null;
  reference_number: string;
  delivery_order_number?: string | null;
  invoice_number?: string | null;
  invoice_date?: Date | null;
  receipt_date: Date;
  status?: "DRAFT" | "RECEIVED" | "COMPLETED" | "CANCELLED";
  notes?: string | null;
  created_by?: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export interface PurchaseReceiptItem {
  id?: string;
  purchase_receipt_id: string;
  product_id: string;
  location_id: string;
  batch_number?: string | null;
  expiry_date?: Date | null;
  quantity: number;
  unit_cost?: number | null;
  reason?: string | null;
}
