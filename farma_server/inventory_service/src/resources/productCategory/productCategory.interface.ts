export interface ProductCategory {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  parent_id?: string;
  is_active?: boolean;
  created_at?: Date;
}
