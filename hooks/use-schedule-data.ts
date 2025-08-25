import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface ScheduleDataOptions {
  tenantId?: string;
  startDate?: string;
  endDate?: string;
  doctorId?: string;
  bypassCache?: boolean;
  limit?: number;
  offset?: number;
}

interface DoctorInfo {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  specialty?: string;
  phone?: string;
}

interface ScheduleWithDoctor {
  id: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  doctorInfo: DoctorInfo;
  title?: string;
  description?: string;
  location?: string;
  status?: string;
}

interface ScheduleStatistics {
  totalSchedules: number;
  upcomingSchedules: number;
  upcomingAppointments: number;
  doctorsWithSchedule: number;
  fromCache?: boolean;
}

/**
 * Custom hook for fetching schedule data with caching support
 * @param options - Options for fetching schedules
 * @returns Schedule data, loading state, and error
 */
export function useScheduleData(options: ScheduleDataOptions = {}) {
  const { data: session } = useSession();
  const [schedules, setSchedules] = useState<ScheduleWithDoctor[]>([]);
  const [statistics, setStatistics] = useState<ScheduleStatistics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  
  const tenantId = options.tenantId || session?.user?.tenantId;
  
  useEffect(() => {
    async function fetchSchedules() {
      if (!tenantId) return;
      
      setLoading(true);
      
      try {
        const params = new URLSearchParams();
        if (options.startDate) params.append('start_date', options.startDate);
        if (options.endDate) params.append('end_date', options.endDate);
        if (options.doctorId) params.append('doctor_id', options.doctorId);
        if (options.bypassCache) params.append('bypass_cache', 'true');
        if (options.limit) params.append('limit', options.limit.toString());
        if (options.offset) params.append('offset', options.offset.toString());
        
        const response = await fetch(`/api/klinik/schedule?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch schedules: ${response.status}`);
        }
        
        const data = await response.json();
        setSchedules(data.schedules || []);
        
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
        console.error('Error fetching schedules:', err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchSchedules();
  }, [tenantId, options.startDate, options.endDate, options.doctorId, options.bypassCache, options.limit, options.offset]);
  
  // Separate function for statistics
  const fetchStatistics = async (bypassCache = false) => {
    if (!tenantId) return;
    
    setLoading(true);
    
    try {
      const params = new URLSearchParams();
      params.append('statistics', 'true');
      if (bypassCache) params.append('bypass_cache', 'true');
      
      const response = await fetch(`/api/klinik/schedule?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch statistics: ${response.status}`);
      }
      
      const data = await response.json();
      setStatistics(data);
      
      return data;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      console.error('Error fetching statistics:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };
  
  // Initial fetch of statistics
  useEffect(() => {
    if (tenantId) {
      fetchStatistics();
    }
  }, [tenantId]);
  
  return {
    schedules,
    statistics,
    loading,
    error,
    fetchStatistics,
    refetch: (bypassCache = true) => {
      const params = new URLSearchParams();
      if (options.startDate) params.append('start_date', options.startDate);
      if (options.endDate) params.append('end_date', options.endDate);
      if (options.doctorId) params.append('doctor_id', options.doctorId);
      params.append('bypass_cache', bypassCache ? 'true' : 'false');
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.offset) params.append('offset', options.offset.toString());
      
      const fetchData = async () => {
        setLoading(true);
        
        try {
          const response = await fetch(`/api/klinik/schedule?${params.toString()}`);
          
          if (!response.ok) {
            throw new Error(`Failed to fetch schedules: ${response.status}`);
          }
          
          const data = await response.json();
          setSchedules(data.schedules || []);
          
        } catch (err) {
          setError(err instanceof Error ? err : new Error('An unknown error occurred'));
          console.error('Error fetching schedules:', err);
        } finally {
          setLoading(false);
        }
      };
      
      fetchData();
    }
  };
}
