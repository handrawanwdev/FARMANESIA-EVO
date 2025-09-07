export interface ProductCategory {
  id: string;
  tenant_id: string;
  code?: string;
  name: string;
  description?: string;
  color?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
}
