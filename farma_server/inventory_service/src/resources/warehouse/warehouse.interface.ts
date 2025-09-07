export interface Warehouse {
  id: string;
  warehouse_code: string;
  warehouse_name: string;
  tenant_id: string;
  address?: string;
  phone?: string;
  email?: string;
  capacity: number;
  capacity_unit: string;
  created_at?: Date;
  updated_at?: Date;
}
