import axios from 'axios';
import { useSession } from 'next-auth/react';
import { useState, useEffect, useCallback } from 'react';
import logger from '@/lib/logger';

export interface ShiftData {
  id: string;
  userId: string;
  userName?: string;
  startTime: Date;
  endTime: Date | null;
  startCash: number;
  endCash: number | null;
  status: 'active' | 'closed';
  branchId?: string;
  notes?: string;
}

/**
 * Hook untuk integrasi manajemen shift POS dengan sistem penjadwalan
 */
export const useShiftIntegration = (branchId?: string) => {
  const { data: session } = useSession();
  const [loading, setLoading] = useState<boolean>(false);
  const [activeShift, setActiveShift] = useState<ShiftData | null>(null);
  const [shifts, setShifts] = useState<ShiftData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isFromMock, setIsFromMock] = useState<boolean>(false);

  /**
   * Mengambil data shift aktif untuk user saat ini
   */
  const getActiveShift = useCallback(async (userId?: string) => {
    if (!userId && !session?.user?.id) {
      setError('User tidak teridentifikasi');
      return null;
    }

    const targetUserId = userId || session?.user?.id;
    setLoading(true);
    setError(null);

    try {
      // Coba ambil dari localStorage terlebih dahulu untuk fast response
      const localShift = localStorage.getItem(`activeShift_${targetUserId}`);
      let cachedShift = null;
      
      if (localShift) {
        try {
          cachedShift = JSON.parse(localShift);
          // Konversi string menjadi Date
          if (cachedShift.startTime) cachedShift.startTime = new Date(cachedShift.startTime);
          if (cachedShift.endTime) cachedShift.endTime = new Date(cachedShift.endTime);
          
          // Jika status closed, hapus dari localStorage
          if (cachedShift.status === 'closed') {
            localStorage.removeItem(`activeShift_${targetUserId}`);
            cachedShift = null;
          } else {
            // Tampilkan data dari cache sembari menunggu API
            setActiveShift(cachedShift);
          }
        } catch (e) {
          logger.warn('Error parsing local shift data', e);
          localStorage.removeItem(`activeShift_${targetUserId}`);
        }
      }

      // Fetch dari API
      const response = await axios.get('/api/schedule/shifts/active', {
        params: {
          userId: targetUserId,
          branchId
        }
      });

      const { shift, isFromMock: isFromMockApi } = response.data;
      setIsFromMock(isFromMockApi);
      
      if (shift) {
        // Konversi string ke Date
        const formattedShift = {
          ...shift,
          startTime: new Date(shift.startTime),
          endTime: shift.endTime ? new Date(shift.endTime) : null
        };
        
        setActiveShift(formattedShift);
        
        // Simpan ke localStorage untuk akses cepat
        localStorage.setItem(`activeShift_${targetUserId}`, JSON.stringify(formattedShift));
        
        return formattedShift;
      } else {
        // Jika tidak ada shift aktif, hapus dari localStorage
        localStorage.removeItem(`activeShift_${targetUserId}`);
        setActiveShift(null);
        return null;
      }
    } catch (err) {
      logger.error('Error fetching active shift', err);
      setError('Gagal mengambil data shift aktif');
      
      // Jika sebelumnya ada data dari localStorage, gunakan itu
      if (cachedShift) {
        setIsFromMock(true);
        return cachedShift;
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [session, branchId]);

  /**
   * Membuka shift baru
   */
  const openShift = async (shiftData: Partial<ShiftData>) => {
    if (!session?.user?.id) {
      setError('User tidak teridentifikasi');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      // Validasi data shift
      if (!shiftData.startCash || isNaN(Number(shiftData.startCash))) {
        setError('Jumlah kas awal tidak valid');
        return null;
      }

      // Siapkan data shift
      const newShift: ShiftData = {
        id: `shift_${Date.now()}`,
        userId: session.user.id,
        userName: session.user.name || undefined,
        startTime: new Date(),
        endTime: null,
        startCash: Number(shiftData.startCash),
        endCash: null,
        status: 'active',
        branchId: branchId || shiftData.branchId,
        notes: shiftData.notes || ''
      };

      // Simpan ke localStorage terlebih dahulu
      localStorage.setItem(`activeShift_${session.user.id}`, JSON.stringify(newShift));
      setActiveShift(newShift);
      
      // Simpan ke server
      const response = await axios.post('/api/schedule/shifts', {
        shiftData: newShift,
        branchId
      });

      const { success, shift, shiftId, isFromMock: isFromMockApi } = response.data;
      setIsFromMock(isFromMockApi);
      
      if (success) {
        // Jika server berhasil menyimpan dengan ID berbeda
        if (shiftId && shiftId !== newShift.id) {
          const updatedShift = {
            ...newShift,
            id: shiftId
          };
          
          setActiveShift(updatedShift);
          localStorage.setItem(`activeShift_${session.user.id}`, JSON.stringify(updatedShift));
          return updatedShift;
        }
        
        return shift || newShift;
      } else {
        // Tetap gunakan data lokal jika server gagal
        setIsFromMock(true);
        return newShift;
      }
    } catch (err) {
      logger.error('Error opening shift', err);
      setError('Gagal membuka shift baru');
      
      // Tetap gunakan data lokal jika terjadi error
      const localShift = localStorage.getItem(`activeShift_${session.user.id}`);
      if (localShift) {
        setIsFromMock(true);
        return JSON.parse(localShift);
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Menutup shift aktif
   */
  const closeShift = async (endCash: number, notes?: string) => {
    if (!session?.user?.id || !activeShift) {
      setError('Tidak ada shift aktif yang dapat ditutup');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      // Validasi
      if (isNaN(Number(endCash))) {
        setError('Jumlah kas akhir tidak valid');
        return false;
      }

      // Update shift
      const closedShift: ShiftData = {
        ...activeShift,
        endTime: new Date(),
        endCash: Number(endCash),
        status: 'closed',
        notes: notes || activeShift.notes
      };

      // Hapus dari localStorage
      localStorage.removeItem(`activeShift_${session.user.id}`);
      setActiveShift(null);

      // Simpan ke server
      const response = await axios.post('/api/schedule/shifts', {
        shiftData: closedShift,
        branchId
      });

      const { success, isFromMock: isFromMockApi } = response.data;
      setIsFromMock(isFromMockApi);
      
      // Jika server gagal, simpan ke localStorage untuk sinkronisasi nanti
      if (!success || isFromMockApi) {
        localStorage.setItem(`closedShift_${closedShift.id}`, JSON.stringify(closedShift));
        setIsFromMock(true);
      }

      return true;
    } catch (err) {
      logger.error('Error closing shift', err);
      setError('Gagal menutup shift aktif');
      
      // Simpan ke localStorage jika server gagal
      const closedShift: ShiftData = {
        ...activeShift,
        endTime: new Date(),
        endCash: Number(endCash),
        status: 'closed',
        notes: notes || activeShift.notes
      };
      
      localStorage.setItem(`closedShift_${closedShift.id}`, JSON.stringify(closedShift));
      setIsFromMock(true);
      
      return true;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Mengambil daftar shift
   */
  const getShifts = async (params?: {
    userId?: string,
    startDate?: string,
    endDate?: string,
    status?: 'active' | 'closed'
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get('/api/schedule/shifts', {
        params: {
          ...params,
          branchId
        }
      });

      const { shifts: fetchedShifts, isFromMock: isFromMockApi } = response.data;
      setIsFromMock(isFromMockApi);
      
      // Format data shift
      const formattedShifts = fetchedShifts.map((shift: any) => ({
        ...shift,
        startTime: new Date(shift.startTime),
        endTime: shift.endTime ? new Date(shift.endTime) : null
      }));
      
      setShifts(formattedShifts);
      return formattedShifts;
    } catch (err) {
      logger.error('Error fetching shifts', err);
      setError('Gagal mengambil daftar shift');
      return [];
    } finally {
      setLoading(false);
    }
  };

  /**
   * Mengambil riwayat shift dengan pagination
   */
  const getShiftHistory = async (params?: {
    userId?: string,
    startDate?: string,
    endDate?: string,
    page?: number,
    limit?: number
  }) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.get('/api/schedule/shifts/history', {
        params: {
          ...params,
          branchId
        }
      });

      const { 
        shifts: fetchedShifts, 
        total, 
        page, 
        limit, 
        totalPages,
        isFromMock: isFromMockApi 
      } = response.data;
      
      setIsFromMock(isFromMockApi);
      
      // Format data shift
      const formattedShifts = fetchedShifts.map((shift: any) => ({
        ...shift,
        startTime: new Date(shift.startTime),
        endTime: shift.endTime ? new Date(shift.endTime) : null
      }));
      
      return {
        shifts: formattedShifts,
        total,
        page,
        limit,
        totalPages,
        isFromMock: isFromMockApi
      };
    } catch (err) {
      logger.error('Error fetching shift history', err);
      setError('Gagal mengambil riwayat shift');
      return {
        shifts: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
        isFromMock: true
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sinkronisasi shift yang tersimpan di localStorage ke server
   */
  const syncLocalShifts = async () => {
    if (!session?.user?.id) return;

    const userId = session.user.id;
    let syncCount = 0;

    // Cek localStorage untuk shift yang perlu disinkronkan
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      
      if (key && key.startsWith('closedShift_')) {
        try {
          const shiftData = JSON.parse(localStorage.getItem(key) || '');
          
          // Coba sinkronkan ke server
          await axios.post('/api/schedule/shifts/sync', {
            shiftData,
            branchId
          });
          
          // Hapus dari localStorage jika berhasil
          localStorage.removeItem(key);
          syncCount++;
        } catch (err) {
          logger.error('Error syncing local shift', err);
        }
      }
    }

    return syncCount;
  };

  // Coba sinkronisasi saat komponen dimuat
  useEffect(() => {
    if (session?.user?.id) {
      syncLocalShifts().catch(err => {
        logger.error('Failed to sync local shifts on load', err);
      });
    }
  }, [session]);

  return {
    activeShift,
    shifts,
    loading,
    error,
    isFromMock,
    getActiveShift,
    openShift,
    closeShift,
    getShifts,
    getShiftHistory,
    syncLocalShifts
  };
};

export default useShiftIntegration;
