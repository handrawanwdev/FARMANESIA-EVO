export interface Expense {
  id?: number;
  description: string;
  date: string; // YYYY-MM-DD
  amount: number;
  reference?: string;
  note?: string;
  category_id?: number;
  payment_method: string;
  receipt_file?: string;
  created_at?: string;
  updated_at?: string;
}
