// schedule.interface.ts

export type ScheduleType = "single" | "range" | "recurring";

export interface Schedule {
  id?: string;
  title: string;
  description?: string;
  location: string;
  all_day?: boolean;
  color?: string;
  notes?: string;
  schedule_type: ScheduleType;
  tenant_id: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface ScheduleTime {
  id?: string;
  schedule_id: string;
  start_date: string;
  end_date?: string;
  start_time: string;
  end_time: string;
  repeat_days?: string[]; // contoh ["Mon", "Wed"]
  created_at?: Date;
  updated_at?: Date;
}

export interface ScheduleParticipant {
  id?: string;
  schedule_id: string;
  employee_id: string;
  created_at?: Date;
  updated_at?: Date;
}
