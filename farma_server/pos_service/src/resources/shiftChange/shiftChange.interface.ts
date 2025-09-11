export interface ShiftChange {
  // Define interface properties 
  id: string;
  tenant_id: string;
  open_time: Date;
  close_time?: Date;
  opening_cash: number;
  closing_cash?: number;
  opened_by: string;
  closed_by?: string;
  handover_to?: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}
