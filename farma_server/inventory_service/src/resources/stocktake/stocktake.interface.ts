export interface Stocktake {
  id: string;
  tenant_id: string;
  name: string;
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  scheduled_date?: Date;
  completed_date?: Date;
  created_by?: string;
  approved_by?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface StocktakeItem {
  id: string;
  stocktake_id: string;
  product_id: string;
  racks_id?: string;
  system_stock: number;
  counted_stock: number;
  variance: number;
  unit_cost: number;
  variance_value: number;
  batch_number?: string;
  expiry_date?: Date;
  notes?: string;
  counted_by?: string;
  counted_at?: Date;
}
