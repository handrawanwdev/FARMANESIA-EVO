export interface Rack {
  id: string;
  rack_code: string;
  rack_name: string;
  warehouse_id: string;
  floor_number: number;
  capacity: number;
  created_at?: Date;
  updated_at?: Date;
}
