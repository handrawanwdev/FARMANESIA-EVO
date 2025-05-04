import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useSession } from 'next-auth/react';

// Tipe untuk permintaan pertukaran jadwal
export interface ScheduleExchange {
  id: string;
  requesterId: string;
  requesteeId: string;
  originalScheduleId: string;
  proposedScheduleId?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  reason?: string;
  notes?: string;
  rejectionReason?: string;
  approvedAt?: Date;
  rejectedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  requester?: { id: string; name: string; email: string };
  requestee?: { id: string; name: string; email: string };
  originalSchedule?: any;
  proposedSchedule?: any;
}

// Tipe untuk respons API
interface ExchangesResponse {
  exchanges: ScheduleExchange[];
  total: number;
  hasMore: boolean;
}

// Parameter untuk hook
interface UseScheduleExchangesParams {
  initialStatus?: string;
  initialLimit?: number;
  fetchOnMount?: boolean;
}

// Hook untuk mengakses API pertukaran jadwal
export const useScheduleExchanges = ({
  initialStatus = null,
  initialLimit = 20,
  fetchOnMount = true
}: UseScheduleExchangesParams = {}) => {
  const { data: session } = useSession();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [exchanges, setExchanges] = useState<ScheduleExchange[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [offset, setOffset] = useState<number>(0);
  const [limit, setLimit] = useState<number>(initialLimit);
  const [status, setStatus] = useState<string | null>(initialStatus);

  // Fungsi untuk mengambil daftar pertukaran jadwal
  const fetchExchanges = useCallback(async (resetOffset = true) => {
    if (!session?.user) return;

    try {
      setLoading(true);
      setError(null);

      const newOffset = resetOffset ? 0 : offset;
      if (resetOffset) {
        setOffset(0);
      }

      const params: any = {
        limit,
        offset: newOffset
      };

      if (status) {
        params.status = status;
      }

      const response = await axios.get<ExchangesResponse>('/api/schedule/exchanges', { params });
      
      const { exchanges: newExchanges, total: newTotal, hasMore: newHasMore } = response.data;
      
      if (resetOffset) {
        setExchanges(newExchanges);
      } else {
        setExchanges(prev => [...prev, ...newExchanges]);
      }
      
      setTotal(newTotal);
      setHasMore(newHasMore);
    } catch (err) {
      console.error('Error fetching schedule exchanges:', err);
      setError('Gagal mengambil data pertukaran jadwal');
    } finally {
      setLoading(false);
    }
  }, [session, limit, offset, status]);

  // Fungsi untuk mengambil lebih banyak data (pagination)
  const fetchMore = useCallback(() => {
    if (hasMore && !loading) {
      setOffset(prev => prev + limit);
      fetchExchanges(false);
    }
  }, [fetchExchanges, hasMore, loading, limit]);

  // Fungsi untuk mengubah status filter
  const changeStatus = useCallback((newStatus: string | null) => {
    setStatus(newStatus);
  }, []);

  // Fungsi untuk membuat permintaan pertukaran jadwal baru
  const createExchange = useCallback(async (exchangeData: {
    originalScheduleId: string;
    proposedScheduleId?: string;
    requesterId: string;
    requesteeId: string;
    reason?: string;
    notes?: string;
  }) => {
    if (!session?.user) return null;

    try {
      setLoading(true);
      setError(null);

      const response = await axios.post<ScheduleExchange>('/api/schedule/exchanges', exchangeData);
      
      // Refresh daftar pertukaran
      fetchExchanges();
      
      return response.data;
    } catch (err) {
      console.error('Error creating schedule exchange:', err);
      setError('Gagal membuat permintaan pertukaran jadwal');
      return null;
    } finally {
      setLoading(false);
    }
  }, [session, fetchExchanges]);

  // Fungsi untuk memperbarui status pertukaran jadwal
  const updateExchangeStatus = useCallback(async (
    id: string, 
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED',
    rejectionReason?: string
  ) => {
    if (!session?.user) return null;

    try {
      setLoading(true);
      setError(null);

      const response = await axios.patch<ScheduleExchange>(`/api/schedule/exchanges/${id}`, {
        status,
        rejectionReason
      });
      
      // Perbarui daftar pertukaran lokal
      setExchanges(prev => 
        prev.map(exchange => 
          exchange.id === id ? response.data : exchange
        )
      );
      
      return response.data;
    } catch (err) {
      console.error('Error updating schedule exchange status:', err);
      setError('Gagal memperbarui status pertukaran jadwal');
      return null;
    } finally {
      setLoading(false);
    }
  }, [session]);

  // Fungsi untuk menghapus pertukaran jadwal
  const deleteExchange = useCallback(async (id: string) => {
    if (!session?.user) return false;

    try {
      setLoading(true);
      setError(null);

      await axios.delete(`/api/schedule/exchanges/${id}`);
      
      // Perbarui daftar pertukaran lokal
      setExchanges(prev => prev.filter(exchange => exchange.id !== id));
      setTotal(prev => prev - 1);
      
      return true;
    } catch (err) {
      console.error('Error deleting schedule exchange:', err);
      setError('Gagal menghapus pertukaran jadwal');
      return false;
    } finally {
      setLoading(false);
    }
  }, [session]);

  // Mengambil permintaan yang dibuat oleh user (as requester)
  const fetchUserRequests = useCallback(async (userStatus: string | null = null) => {
    if (!session?.user) return;

    try {
      setLoading(true);
      setError(null);

      const params: any = {
        type: 'requests',
        limit,
        offset: 0
      };

      if (userStatus) {
        params.status = userStatus;
      }

      const response = await axios.get<ExchangesResponse>('/api/schedule/exchanges/user', { params });
      
      const { exchanges: newExchanges, total: newTotal, hasMore: newHasMore } = response.data;
      
      setExchanges(newExchanges);
      setTotal(newTotal);
      setHasMore(newHasMore);
    } catch (err) {
      console.error('Error fetching user exchange requests:', err);
      setError('Gagal mengambil data permintaan pertukaran jadwal');
    } finally {
      setLoading(false);
    }
  }, [session, limit]);

  // Mengambil permintaan yang diterima oleh user (as requestee)
  const fetchUserResponses = useCallback(async (userStatus: string | null = null) => {
    if (!session?.user) return;

    try {
      setLoading(true);
      setError(null);

      const params: any = {
        type: 'responses',
        limit,
        offset: 0
      };

      if (userStatus) {
        params.status = userStatus;
      }

      const response = await axios.get<ExchangesResponse>('/api/schedule/exchanges/user', { params });
      
      const { exchanges: newExchanges, total: newTotal, hasMore: newHasMore } = response.data;
      
      setExchanges(newExchanges);
      setTotal(newTotal);
      setHasMore(newHasMore);
    } catch (err) {
      console.error('Error fetching user exchange responses:', err);
      setError('Gagal mengambil data respons pertukaran jadwal');
    } finally {
      setLoading(false);
    }
  }, [session, limit]);

  // Ambil data saat komponen dimount jika fetchOnMount=true
  useEffect(() => {
    if (fetchOnMount && session?.user) {
      fetchExchanges();
    }
  }, [fetchOnMount, session, fetchExchanges]);

  return {
    exchanges,
    total,
    hasMore,
    loading,
    error,
    fetchExchanges,
    fetchMore,
    changeStatus,
    createExchange,
    updateExchangeStatus,
    deleteExchange,
    fetchUserRequests,
    fetchUserResponses
  };
};
