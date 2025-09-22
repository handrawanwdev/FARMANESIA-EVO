// interfaces/attendance.interface.ts
export interface IAttendance {
  id?: string;
  employee_id: string;
  date: string; // format YYYY-MM-DD
  time: string; // format HH:MM:SS
  status: 'present' | 'late' | 'absent';
  reason?: string;
  created_at?: string;
  updated_at?: string;
}
