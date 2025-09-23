// voucher_promotion.interface.ts
export interface IVoucher {
  id?: string;
  code: string;
  category?: string;
  discount_type: "percentage" | "nominal";
  discount_value: number;
  min_purchase: number;
  max_discount: number;
  valid_until: string; // ISO date string
  created_at?: string;
  updated_at?: string;
}
