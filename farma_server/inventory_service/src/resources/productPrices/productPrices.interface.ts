export interface ProductPrice {
  id: string;
  product_id: string;
  customer_group_id: string;
  base_price: number;
  discount_percent?: number;
  final_price: number;
  created_at?: Date;
  updated_at?: Date;
}
