export interface IScheduleSwapRequest {
  id?: string;
  requester_id: string;
  target_employee_id: string;
  requester_schedule_id: string;
  target_schedule_id: string;
  reason?: string;
  status?: 'pending' | 'approved' | 'rejected';
  created_at?: Date;
  updated_at?: Date;
}
