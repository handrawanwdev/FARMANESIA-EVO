// product.interface.ts

export interface ProductPrices {
  id: string;
  product_id: string;
  customer_group_id: string;
  base_price: number;
  discount_percent: number;
  final_price: number;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface PackagingLevel {
  name?: string;
  quantity?: number;
}

export interface DrugRegulation {
  id: string;
  product_id: string;
  drug_class: string;
  requirements?: string;
  storage_requirements?: string;
  requires_prescription: boolean;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export interface Product {
  id: string;
  tenant_id: string;
  name: string;
  sku: string;
  barcode?: string;
  brand?: string;
  product_type?: string;
  description?: string;
  image_url?: string;
  category_id?: string;
  manufacture_id?: string;
  supplier_id?: string;
  min_stock?: number;
  max_stock?: number;
  buffer_stock?: number;
  rack_id: string;
  unit: string;
  requires_batch?: boolean;
  requires_expiry?: boolean;
  buy_price?: number;
  sell_price?: number;
  is_active?: boolean;
  packaging_primary?: PackagingLevel;
  packaging_secondary?: PackagingLevel;
  packaging_tertiary?: PackagingLevel;
  drug_regulations?: DrugRegulation;
  product_prices?: ProductPrices[];
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date;
}

export interface ProductWithExtras extends Product {
  packaging_levels?: Record<string, {
    name: string;
    quantity: number;
    level: number;
  }>;
  packaging_primary?: any;
  packaging_secondary?: any;
  packaging_tertiary?: any;
}
