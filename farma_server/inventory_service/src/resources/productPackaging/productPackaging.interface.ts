// productPackaging.interface.ts
export interface ProductPackagingLevel {
  id?: string;
  product_id: string | null;
  parent_id?: string | null;
  name: string;
  code?: string | null;
  quantity: number | null;
  is_primary?: boolean | null;
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date | null;
}
