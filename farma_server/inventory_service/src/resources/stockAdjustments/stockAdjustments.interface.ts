export type AdjustmentStatus = "draft" | "pending" | "approved" | "rejected";

export interface StockAdjustments {
  id: string;
  tenant_id: string;
  product_id: string;
  batch_number: string;
  system_quantity: number;
  counted_quantity: number;
  adjustment_quantity: number;
  adjustment_type: "increase" | "decrease";
  reason: string;
  created_at: Date;
  updated_at: Date;
  created_by: string;
}

export interface Adjustment {
  id: string;
  tenant_id: string;
  adjustment_number: string;
  adjustment_date: Date;
  created_by: string;
  approved_by?: string;
  status: AdjustmentStatus;
  notes?: string;
  items: StockAdjustments[];
  created_at: Date;
  updated_at: Date;
}
