import { useState, useEffect } from 'react';
import axios from 'axios';

// Interface untuk data shift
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

// Interface untuk data karyawan
export interface Employee {
  id: string;
  name: string;
  role: string;
  branchId: string;
  branchName?: string;
  isActive: boolean;
  scheduleIds?: string[];
}

// Interface untuk data jadwal
export interface Schedule {
  id: string;
  name: string;
  userId: string;
  userName?: string;
  startTime: string;
  endTime: string;
  days: string[];
  status: string;
  branchId?: string;
}

/**
 * Hook untuk integrasi antar modul di aplikasi FARMANESIA-EVO
 * Memungkinkan komunikasi dan berbagi data antara modul POS, Inventaris, dan Jadwal
 */
const useModuleIntegration = () => {
  const [branchId, setBranchId] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  
  // Ambil ID cabang dari localStorage pada inisialisasi
  useEffect(() => {
    const storedBranchId = localStorage.getItem('currentBranchId');
    if (storedBranchId) {
      setBranchId(storedBranchId);
    } else {
      // Default branch ID jika tidak ada yang disimpan
      const defaultBranchId = 'branch_1';
      localStorage.setItem('currentBranchId', defaultBranchId);
      setBranchId(defaultBranchId);
    }
    
    // Ambil data user saat ini dari localStorage
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);
  
  // Integrasi dengan modul Jadwal (Shift)
  const getScheduleData = async (userId?: string): Promise<Schedule[]> => {
    try {
      // Coba ambil data jadwal dari API
      const response = await axios.get('http://localhost:7071/schedule', {
        params: { userId, branchId: branchId }
      });
      
      // Jika berhasil, kembalikan data dari API
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      }
    } catch (error) {
      console.warn('Gagal mengambil data jadwal dari API, menggunakan data lokal:', error);
      
      // Jika terjadi error, coba ambil dari localStorage
      const storedSchedules = localStorage.getItem('userSchedules');
      if (storedSchedules) {
        return JSON.parse(storedSchedules);
      }
    }
    
    // Jika semua gagal, kembalikan dummy data
    return [
      {
        id: 'sched_001',
        userId: userId || '1',
        name: 'Shift Pagi',
        startTime: '08:00',
        endTime: '14:00',
        days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
        status: 'active'
      },
      {
        id: 'sched_002',
        userId: userId || '1',
        name: 'Shift Sore',
        startTime: '14:00',
        endTime: '20:00',
        days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
        status: 'active'
      },
      {
        id: 'sched_003',
        userId: userId || '1',
        name: 'Shift Weekend',
        startTime: '09:00',
        endTime: '15:00',
        days: ['Sabtu', 'Minggu'],
        status: 'active'
      }
    ];
  };
  
  // Integrasi dengan modul Karyawan (Employees)
  const getEmployeeData = async (userId?: string): Promise<Employee[]> => {
    try {
      // Coba ambil data karyawan dari API
      const response = await axios.get('http://localhost:7071/settings/employees', {
        params: { branchId: branchId }
      });
      
      // Jika berhasil, kembalikan data dari API
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      }
    } catch (error) {
      console.warn('Gagal mengambil data karyawan dari API, menggunakan data lokal:', error);
    }
    
    // Jika gagal, kembalikan dummy data
    return [
      {
        id: '1',
        name: 'Kasir Utama',
        role: 'CASHIER',
        branchId: branchId || 'branch_1',
        branchName: 'Cabang Pusat',
        isActive: true,
        scheduleIds: ['sched_001', 'sched_002']
      },
      {
        id: '2',
        name: 'Asisten Apoteker',
        role: 'ASSISTANT',
        branchId: branchId || 'branch_1',
        branchName: 'Cabang Pusat',
        isActive: true,
        scheduleIds: ['sched_003']
      }
    ];
  };
  
  // Simpan data shift ke modul Jadwal
  const saveShiftToSchedule = async (shiftData: ShiftData): Promise<boolean> => {
    try {
      // Tambahkan informasi branchId ke data shift
      const enrichedShiftData = {
        ...shiftData,
        branchId: branchId
      };
      
      // Coba simpan ke API
      await axios.post('http://localhost:7071/schedule/shifts', enrichedShiftData);
      
      // Juga simpan di localStorage untuk backup dan demo
      const allShifts = localStorage.getItem('allShifts') || '[]';
      const shifts = JSON.parse(allShifts);
      shifts.push(enrichedShiftData);
      localStorage.setItem('allShifts', JSON.stringify(shifts));
      
      return true;
    } catch (error) {
      console.error('Error saving shift data to schedule:', error);
      
      // Simpan di localStorage meskipun API gagal
      try {
        const enrichedShiftData = {
          ...shiftData,
          branchId: branchId
        };
        
        const allShifts = localStorage.getItem('allShifts') || '[]';
        const shifts = JSON.parse(allShifts);
        shifts.push(enrichedShiftData);
        localStorage.setItem('allShifts', JSON.stringify(shifts));
      } catch (localError) {
        console.error('Failed to save to localStorage too:', localError);
      }
      
      return false;
    }
  };
  
  // Integrasi dengan modul Produk (Inventory)
  const getProductCategories = async () => {
    try {
      // Dalam implementasi sebenarnya, ini akan memanggil API
      // Menggunakan localStorage untuk demo
      const storedCategories = localStorage.getItem('productCategories');
      
      // Jika ada kategori tersimpan, gunakan itu
      if (storedCategories) {
        return JSON.parse(storedCategories);
      }
      
      // Data kategori produk dummy
      const categories = [
        { id: 'cat001', name: 'Obat Resep', count: 145, icon: 'FaPrescription' },
        { id: 'cat002', name: 'Obat Bebas', count: 87, icon: 'FaPills' },
        { id: 'cat003', name: 'Herbal & Suplemen', count: 56, icon: 'FaLeaf' },
        { id: 'cat004', name: 'Perawatan Tubuh', count: 78, icon: 'FaSprayCan' },
        { id: 'cat005', name: 'Kesehatan Ibu & Anak', count: 42, icon: 'FaChild' },
        { id: 'cat006', name: 'Perawatan Bayi', count: 29, icon: 'FaBaby' },
        { id: 'cat007', name: 'Alat Kesehatan', count: 38, icon: 'FaFirstAid' }
      ];
      
      localStorage.setItem('productCategories', JSON.stringify(categories));
      return categories;
    } catch (error) {
      console.error('Error getting product categories:', error);
      return [];
    }
  };
  
  // Ambil produk berdasarkan kategori
  const getProductsByCategory = async (categoryId: string) => {
    try {
      // Produk dummy untuk demo
      const allProducts = [
        // Kategori Obat Resep (cat001)
        { id: 'prod001', name: 'Amoxicillin 500mg', price: 15000, category: 'cat001', stock: 150 },
        { id: 'prod002', name: 'Cefixime 200mg', price: 18000, category: 'cat001', stock: 120 },
        { id: 'prod003', name: 'Omeprazole 20mg', price: 12000, category: 'cat001', stock: 180 },
        
        // Kategori Obat Bebas (cat002)
        { id: 'prod004', name: 'Paracetamol 500mg', price: 8000, category: 'cat002', stock: 200 },
        { id: 'prod005', name: 'Ibuprofen 400mg', price: 9500, category: 'cat002', stock: 180 },
        { id: 'prod006', name: 'Loratadine 10mg', price: 7000, category: 'cat002', stock: 160 },
        
        // Kategori Herbal & Suplemen (cat003)
        { id: 'prod007', name: 'Kunyit Kapsul', price: 24000, category: 'cat003', stock: 90 },
        { id: 'prod008', name: 'Minyak Ikan 1000mg', price: 85000, category: 'cat003', stock: 75 },
        { id: 'prod009', name: 'Vitamin C 1000mg', price: 45000, category: 'cat003', stock: 110 },
        
        // Kategori lainnya ...
      ];
      
      // Filter berdasarkan kategori
      if (categoryId === 'all') {
        return allProducts;
      }
      
      return allProducts.filter(product => product.category === categoryId);
    } catch (error) {
      console.error('Error getting products by category:', error);
      return [];
    }
  };
  
  // Simpan transaksi ke modul keuangan/laporan
  const saveTransactionToFinance = async (transaction: any) => {
    try {
      // Menyimpan ke localStorage untuk demo
      const storedTransactions = localStorage.getItem('posTransactions');
      let transactions = storedTransactions ? JSON.parse(storedTransactions) : [];
      
      transactions.push({
        ...transaction,
        id: `trans_${Date.now()}`,
        timestamp: new Date()
      });
      
      localStorage.setItem('posTransactions', JSON.stringify(transactions));
      
      return true;
    } catch (error) {
      console.error('Error saving transaction to finance:', error);
      return false;
    }
  };
  
  // Get cluster branch data
  const getBranchData = async () => {
    try {
      // Coba ambil data cabang dari API
      const response = await axios.get('http://localhost:7071/settings/branches');
      
      // Jika berhasil, kembalikan data dari API
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      }
    } catch (error) {
      console.warn('Gagal mengambil data cabang dari API, menggunakan data lokal:', error);
    }
    
    // Jika gagal, kembalikan dummy data
    return [
      {
        id: 'branch_1',
        name: 'Cabang Pusat',
        address: 'Jl. Raya Utama No. 1',
        code: 'CP',
        isActive: true
      },
      {
        id: 'branch_2',
        name: 'Cabang Timur',
        address: 'Jl. Raya Timur No. 5',
        code: 'CT',
        isActive: true
      }
    ];
  };
  
  // Ambil shift aktif berdasarkan user dan branch
  const getActiveShift = async (userId: string): Promise<ShiftData | null> => {
    try {
      // Coba ambil data shift dari API
      const response = await axios.get(`http://localhost:7071/schedule/shifts/active`, {
        params: { userId, branchId: branchId }
      });
      
      // Jika berhasil dan ada data
      if (response.data) {
        // Konversi string date ke objek Date
        const shift = response.data;
        shift.startTime = new Date(shift.startTime);
        if (shift.endTime) {
          shift.endTime = new Date(shift.endTime);
        }
        return shift;
      }
    } catch (error) {
      console.warn('Gagal mengambil data shift aktif dari API, menggunakan data lokal:', error);
    }
    
    // Jika API gagal, coba ambil dari localStorage
    const storedShift = localStorage.getItem('currentShift');
    if (storedShift) {
      const parsedShift = JSON.parse(storedShift);
      
      // Parse date strings back to Date objects
      parsedShift.startTime = new Date(parsedShift.startTime);
      if (parsedShift.endTime) {
        parsedShift.endTime = new Date(parsedShift.endTime);
      }
      
      return parsedShift;
    }
    
    return null;
  };
  
  // Dapatkan riwayat shift untuk laporan
  const getShiftHistory = async (params: { userId?: string, startDate?: string, endDate?: string }) => {
    try {
      // Tambahkan branchId ke parameter
      const queryParams = { ...params, branchId: branchId };
      
      // Coba ambil riwayat shift dari API
      const response = await axios.get('http://localhost:7071/schedule/shifts/history', {
        params: queryParams
      });
      
      // Jika berhasil, kembalikan data dari API
      if (response.data && Array.isArray(response.data)) {
        return response.data;
      }
    } catch (error) {
      console.warn('Gagal mengambil riwayat shift dari API, menggunakan data lokal:', error);
    }
    
    // Jika gagal, coba ambil dari localStorage
    const allShifts = localStorage.getItem('allShifts');
    if (allShifts) {
      return JSON.parse(allShifts);
    }
    
    return [];
  };
  
  return {
    getScheduleData,
    saveShiftToSchedule,
    getEmployeeData,
    getBranchData,
    getActiveShift,
    getShiftHistory,
    branchId,
    // Integrasi Produk dengan Inventaris
    getProductCategories,
    getProductsByCategory,
    // Integrasi Transaksi dengan Keuangan/Laporan
    saveTransactionToFinance
  };
};

export default useModuleIntegration;
