export interface Customers {
  // Define interface properties here
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  address?: string;
  customer_groups_id: string;
  created_at: Date;
  updated_at: Date;
}
