// promotion.interface.ts
export type DiscountType = "percentage" | "nominal" | "buy_x_get_y" | "bundle";

export interface IPromotion {
  id?: string;
  name: string;
  description?: string;
  discount_type: DiscountType;
  discount_value: number;
  min_purchase: number;
  max_discount: number;
  start_date: string; // ISO date
  end_date: string;   // ISO date
  status?: "active" | "inactive";
  created_at?: string;
  updated_at?: string;
}

// Detail Buy X Get Y
export interface IPromotionBuyXGetY {
  id?: string;
  promotion_id: string;
  buy_quantity: number;
  free_quantity: number;
  products: string[]; // Array of product IDs
}

// Detail Bundle
export interface IPromotionBundleProduct {
  id?: string;
  promotion_id: string;
  product_id: string;
  min_quantity: number;
  max_quantity: number;
  bundle_discount_type: "percentage" | "nominal";
  bundle_discount_value: number;
}
