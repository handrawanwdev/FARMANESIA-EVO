import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { format } from 'date-fns';
import { useToast } from '@/components/ui/use-toast';

interface DateRange {
  from: Date;
  to: Date;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Schedule {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  location: string;
}

export interface AttendanceLog {
  id: string;
  userId: string;
  scheduleId: string | null;
  date: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  scheduledStartTime: string | null;
  scheduledEndTime: string | null;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EARLY_LEAVE' | 'LEAVE';
  lateMinutes: number;
  earlyLeaveMinutes: number;
  notes: string | null;
  user: User;
  schedule: Schedule | null;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceSummary {
  user: User;
  totalDays: number;
  present: number;
  absent: number;
  late: number;
  earlyLeave: number;
  leave: number;
  totalLateMinutes: number;
  totalEarlyLeaveMinutes: number;
}

export interface ShiftChange {
  id: string;
  userId: string;
  originalScheduleId: string;
  newScheduleId: string | null;
  requestDate: string;
  approvalDate: string | null;
  approvedById: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reason: string | null;
  user: User;
  approver: User | null;
  originalSchedule: Schedule;
  newSchedule: Schedule | null;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

// Hook untuk laporan kehadiran
export function useAttendanceLogs(dateRange: DateRange) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user?.tenantId) return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await axios.get('/api/schedule/attendance/logs', {
          params: {
            tenantId: session.user.tenantId,
            startDate: format(dateRange.from, 'yyyy-MM-dd'),
            endDate: format(dateRange.to, 'yyyy-MM-dd')
          }
        });
        setAttendanceLogs(response.data);
      } catch (err) {
        console.error('Error fetching attendance logs:', err);
        setError('Gagal memuat data kehadiran');
        toast({
          variant: 'destructive',
          title: 'Terjadi Kesalahan',
          description: 'Gagal memuat data kehadiran. Silahkan coba lagi nanti.'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [dateRange, session, toast]);

  return { attendanceLogs, isLoading, error };
}

// Hook untuk ringkasan kehadiran
export function useAttendanceSummary(dateRange: DateRange) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryData, setSummaryData] = useState<AttendanceSummary[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user?.tenantId) return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await axios.get('/api/schedule/attendance/logs', {
          params: {
            tenantId: session.user.tenantId,
            startDate: format(dateRange.from, 'yyyy-MM-dd'),
            endDate: format(dateRange.to, 'yyyy-MM-dd'),
            summary: true
          }
        });
        setSummaryData(response.data);
      } catch (err) {
        console.error('Error fetching attendance summary:', err);
        setError('Gagal memuat ringkasan kehadiran');
        toast({
          variant: 'destructive',
          title: 'Terjadi Kesalahan',
          description: 'Gagal memuat ringkasan kehadiran. Silahkan coba lagi nanti.'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [dateRange, session, toast]);

  return { summaryData, isLoading, error };
}

// Hook untuk shift changes
export function useShiftChanges(dateRange: DateRange) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [shiftChanges, setShiftChanges] = useState<ShiftChange[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user?.tenantId) return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await axios.get('/api/schedule/attendance/shift-changes', {
          params: {
            tenantId: session.user.tenantId,
            startDate: format(dateRange.from, 'yyyy-MM-dd'),
            endDate: format(dateRange.to, 'yyyy-MM-dd')
          }
        });
        setShiftChanges(response.data);
      } catch (err) {
        console.error('Error fetching shift changes:', err);
        setError('Gagal memuat data pergantian shift');
        toast({
          variant: 'destructive',
          title: 'Terjadi Kesalahan',
          description: 'Gagal memuat data pergantian shift. Silahkan coba lagi nanti.'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [dateRange, session, toast]);

  return { shiftChanges, isLoading, error };
}

// Hook untuk user attendance
export function useUserAttendanceLogs(userId: string, dateRange: DateRange) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userLogs, setUserLogs] = useState<AttendanceLog[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user?.tenantId || !userId) return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await axios.get('/api/schedule/attendance/logs', {
          params: {
            tenantId: session.user.tenantId,
            userId,
            startDate: format(dateRange.from, 'yyyy-MM-dd'),
            endDate: format(dateRange.to, 'yyyy-MM-dd')
          }
        });
        setUserLogs(response.data);
      } catch (err) {
        console.error('Error fetching user attendance logs:', err);
        setError('Gagal memuat data kehadiran user');
        toast({
          variant: 'destructive',
          title: 'Terjadi Kesalahan',
          description: 'Gagal memuat data kehadiran user. Silahkan coba lagi nanti.'
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (userId) {
      fetchData();
    }
  }, [userId, dateRange, session, toast]);

  return { userLogs, isLoading, error };
}
