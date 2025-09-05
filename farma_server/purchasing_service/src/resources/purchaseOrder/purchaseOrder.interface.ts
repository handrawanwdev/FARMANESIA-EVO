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
  order_number: string;
  supplier_id: string;
  order_date: string;
  expected_delivery_date?: string;
  total_amount?: number;
  status?: "draft" | "submitted" | "received" | "cancelled";
  items?: PurchaseOrderItem[];
  created_at?: Date;
  updated_at?: Date;
}
