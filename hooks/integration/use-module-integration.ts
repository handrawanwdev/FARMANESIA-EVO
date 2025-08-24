import { useState, useEffect } from 'react';
import axios, { AxiosError } from 'axios';

/**
 * Maximum number of retry attempts for API calls
 */
const MAX_RETRY_ATTEMPTS = 2;

/**
 * Delay between retry attempts in milliseconds
 */
const RETRY_DELAY_MS = 1000;

/**
 * Helper function to delay execution
 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Error utility for API calls with retry logic
 */
const fetchWithRetry = async <T>(apiCall: () => Promise<T>, fallbackData: T, errorMessage: string): Promise<T> => {
  let attempts = 0;
  
  while (attempts < MAX_RETRY_ATTEMPTS) {
    try {
      return await apiCall();
    } catch (error) {
      attempts++;
      const isLastAttempt = attempts >= MAX_RETRY_ATTEMPTS;
      
      // Log detailed error information
      if (error instanceof AxiosError) {
        console.error(
          `${errorMessage} (Attempt ${attempts}/${MAX_RETRY_ATTEMPTS}):\n` +
          `Status: ${error.response?.status || 'Unknown'}\n` +
          `Message: ${error.message}\n` +
          `URL: ${error.config?.url || 'Unknown'}`, 
          error.response?.data
        );
      } else {
        console.error(`${errorMessage} (Attempt ${attempts}/${MAX_RETRY_ATTEMPTS}):`, error);
      }
      
      if (isLastAttempt) {
        console.warn(`All ${MAX_RETRY_ATTEMPTS} attempts failed. Using fallback data.`);
        return fallbackData;
      }
      
      // Wait before retrying
      await delay(RETRY_DELAY_MS);
      console.log(`Retrying... (${attempts}/${MAX_RETRY_ATTEMPTS})`);
    }
  }
  
  // This should never be reached due to the loop structure, but TypeScript requires a return
  return fallbackData;
};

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
    // Try to get from localStorage first
    const storedSchedules = localStorage.getItem('userSchedules');
    let localSchedules: Schedule[] = [];
    
    if (storedSchedules) {
      try {
        localSchedules = JSON.parse(storedSchedules);
      } catch (e) {
        console.warn('Error parsing stored schedules:', e);
      }
    }
    
    // Prepare fallback data (dummy schedules)
    const dummySchedules = [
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
    
    // Use localSchedules if available, otherwise use dummy data
    const fallbackData = localSchedules.length > 0 ? localSchedules : dummySchedules;
    
    // Use fetchWithRetry to handle API call with retries
    return await fetchWithRetry<Schedule[]>(
      async () => {
        const response = await axios.get('http://localhost:7071/schedule', {
          params: { userId, branchId: branchId }
        });
        
        if (response.data && Array.isArray(response.data)) {
          // Update localStorage with fresh data
          localStorage.setItem('userSchedules', JSON.stringify(response.data));
          return response.data;
        }
        
        throw new Error('Invalid schedule data returned from API');
      },
      fallbackData,
      `Failed to fetch schedule data${userId ? ` for user ${userId}` : ''}`
    );
  };
  
  // Integrasi dengan modul Karyawan (Employees)
  const getEmployeeData = async (userId?: string): Promise<Employee[]> => {
    // Prepare fallback data
    const dummyEmployees = [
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
    
    return await fetchWithRetry<Employee[]>(
      async () => {
        const response = await axios.get('http://localhost:7071/settings/employees', {
          params: { branchId: branchId, userId }
        });
        
        if (response.data && Array.isArray(response.data)) {
          return response.data;
        }
        
        throw new Error('Invalid employee data returned from API');
      },
      dummyEmployees,
      `Failed to fetch employee data${userId ? ` for user ${userId}` : ''}`
    );
  };
  
  // Simpan data shift ke modul Jadwal
  const saveShiftToSchedule = async (shiftData: ShiftData): Promise<boolean> => {
    // Add branch ID to shift data
    const enrichedShiftData = {
      ...shiftData,
      branchId: branchId
    };
    
    // Save to localStorage regardless of API success (for resilience)
    try {
      const allShifts = localStorage.getItem('allShifts') || '[]';
      const shifts = JSON.parse(allShifts);
      shifts.push(enrichedShiftData);
      localStorage.setItem('allShifts', JSON.stringify(shifts));
    } catch (localError) {
      console.error('Failed to save shift to localStorage:', localError);
    }
    
    // Try to save to API with retry
    return await fetchWithRetry<boolean>(
      async () => {
        const response = await axios.post('http://localhost:7071/schedule/shifts', enrichedShiftData);
        return response.status >= 200 && response.status < 300;
      },
      false,
      `Failed to save shift data for user ${shiftData.userId}`
    ).catch(() => false); // Ensure we always return a boolean
  };
  
  // Integrasi dengan modul Produk (Inventory)
  const getProductCategories = async (): Promise<Array<{id: string, name: string, count: number, icon: string}>> => {
    // Try to get from localStorage first
    const storedCategories = localStorage.getItem('productCategories');
    let localCategories: Array<{id: string, name: string, count: number, icon: string}> = [];
    
    if (storedCategories) {
      try {
        localCategories = JSON.parse(storedCategories);
      } catch (e) {
        console.warn('Error parsing stored product categories:', e);
      }
    }
    
    // Data kategori produk dummy
    const dummyCategories = [
        { id: 'cat001', name: 'Obat Resep', count: 145, icon: 'FaPrescription' },
        { id: 'cat002', name: 'Obat Bebas', count: 87, icon: 'FaPills' },
        { id: 'cat003', name: 'Herbal & Suplemen', count: 56, icon: 'FaLeaf' },
        { id: 'cat004', name: 'Perawatan Tubuh', count: 78, icon: 'FaSprayCan' },
        { id: 'cat005', name: 'Kesehatan Ibu & Anak', count: 42, icon: 'FaChild' },
        { id: 'cat006', name: 'Perawatan Bayi', count: 29, icon: 'FaBaby' },
        { id: 'cat007', name: 'Alat Kesehatan', count: 38, icon: 'FaFirstAid' }
      ];
    
    // Use localCategories if available, otherwise use dummy data
    const fallbackData = localCategories.length > 0 ? localCategories : dummyCategories;
    
    // Try to get from API with retry
    return await fetchWithRetry<Array<{id: string, name: string, count: number, icon: string}>>(
      async () => {
        const response = await axios.get('http://localhost:7071/inventory/categories');
        
        if (response.data && Array.isArray(response.data)) {
          // Store to localStorage
          localStorage.setItem('productCategories', JSON.stringify(response.data));
          return response.data;
        }
        
        throw new Error('Invalid product category data returned from API');
      },
      fallbackData,
      'Failed to fetch product categories'
    );
  };
  
  // Ambil produk berdasarkan kategori
  const getProductsByCategory = async (categoryId: string): Promise<Array<{id: string, name: string, price: number, category: string, stock: number}>> => {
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
      
    
    // Prepare filtered products as fallback
    const filteredProducts = categoryId === 'all' 
      ? allProducts 
      : allProducts.filter(product => product.category === categoryId);
      
    // Try to get from API with retry
    return await fetchWithRetry<Array<{id: string, name: string, price: number, category: string, stock: number}>>(
      async () => {
        const response = await axios.get('http://localhost:7071/inventory/products', {
          params: { categoryId }
        });
        
        if (response.data && Array.isArray(response.data)) {
          return response.data;
        }
        
        throw new Error('Invalid product data returned from API');
      },
      filteredProducts,
      `Failed to fetch products for category ${categoryId}`
    );
  };
  
  // Simpan transaksi ke modul keuangan/laporan
  const saveTransactionToFinance = async (transaction: any): Promise<boolean> => {
    // Prepare enriched transaction
    const enrichedTransaction = {
      ...transaction,
      id: `trans_${Date.now()}`,
      timestamp: new Date(),
      branchId
    };
    
    // Save to localStorage for resilience
    try {
      const storedTransactions = localStorage.getItem('posTransactions');
      let transactions = storedTransactions ? JSON.parse(storedTransactions) : [];
      transactions.push(enrichedTransaction);
      localStorage.setItem('posTransactions', JSON.stringify(transactions));
    } catch (localError) {
      console.error('Failed to save transaction to localStorage:', localError);
    }
    
    // Try to save to API with retry
    return await fetchWithRetry<boolean>(
      async () => {
        const response = await axios.post('http://localhost:7071/finance/transactions', enrichedTransaction);
        return response.status >= 200 && response.status < 300;
      },
      true, // Optimistically return true if API fails but localStorage succeeded
      'Failed to save transaction to finance API'
    ).catch(() => false); // Ensure we always return a boolean
  };
  
  // Get cluster branch data
  const getBranchData = async (): Promise<Array<{id: string, name: string, address: string, code: string, isActive: boolean}>> => {
    const dummyBranches = [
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
    
    return await fetchWithRetry<Array<{id: string, name: string, address: string, code: string, isActive: boolean}>>(
      async () => {
        const response = await axios.get('http://localhost:7071/settings/branches');
        
        if (response.data && Array.isArray(response.data)) {
          return response.data;
        }
        
        throw new Error('Invalid branch data returned from API');
      },
      dummyBranches,
      'Failed to fetch branch data'
    );
  };
  
  // Ambil shift aktif berdasarkan user dan branch
  const getActiveShift = async (userId: string): Promise<ShiftData | null> => {
    // Try to get from localStorage first as an optimization
    const storedShift = localStorage.getItem('currentShift');
    let localShift: ShiftData | null = null;
    
    if (storedShift) {
      try {
        const parsedShift = JSON.parse(storedShift);
        // Parse date strings to Date objects
        parsedShift.startTime = new Date(parsedShift.startTime);
        if (parsedShift.endTime) {
          parsedShift.endTime = new Date(parsedShift.endTime);
        }
        localShift = parsedShift;
      } catch (e) {
        console.warn('Error parsing stored shift:', e);
      }
    }
    
    // Use fetchWithRetry to handle API call with retries
    return await fetchWithRetry<ShiftData | null>(
      async () => {
        const response = await axios.get(`http://localhost:7071/schedule/shifts/active`, {
          params: { userId, branchId: branchId }
        });
        
        if (response.data) {
          // Convert string dates to Date objects
          const shift = response.data;
          shift.startTime = new Date(shift.startTime);
          if (shift.endTime) {
            shift.endTime = new Date(shift.endTime);
          }
          
          // Update localStorage with fresh data
          localStorage.setItem('currentShift', JSON.stringify(shift));
          return shift;
        }
        return null;
      },
      localShift, // Fallback to localStorage data
      `Failed to fetch active shift for user ${userId}`
    );
  };
  
  // Dapatkan riwayat shift untuk laporan
  const getShiftHistory = async (params: { userId?: string, startDate?: string, endDate?: string }): Promise<ShiftData[]> => {
    // Try to get from localStorage first
    const allShifts = localStorage.getItem('allShifts');
    let localShifts: ShiftData[] = [];
    
    if (allShifts) {
      try {
        localShifts = JSON.parse(allShifts);
        // Convert string dates to Date objects
        localShifts = localShifts.map(shift => ({
          ...shift,
          startTime: new Date(shift.startTime),
          endTime: shift.endTime ? new Date(shift.endTime) : null
        }));
      } catch (e) {
        console.warn('Error parsing stored shifts:', e);
      }
    }
    
    // Add branchId to parameters
    const queryParams = { ...params, branchId: branchId };
    
    return await fetchWithRetry<ShiftData[]>(
      async () => {
        const response = await axios.get('http://localhost:7071/schedule/shifts/history', {
          params: queryParams
        });
        
        if (response.data && Array.isArray(response.data)) {
          // Convert dates and store in localStorage
          const shifts = response.data.map(shift => ({
            ...shift,
            startTime: new Date(shift.startTime),
            endTime: shift.endTime ? new Date(shift.endTime) : null
          }));
          localStorage.setItem('allShifts', JSON.stringify(shifts));
          return shifts;
        }
        
        throw new Error('Invalid shift history data returned from API');
      },
      localShifts,
      'Failed to fetch shift history'
    );
  };
  
  /**
   * Check if backend services are available
   * @returns Promise<boolean> indicating if services are available
   */
  const checkBackendAvailability = async (): Promise<boolean> => {
    try {
      const healthCheckUrl = 'http://localhost:7071/health';
      const response = await axios.get(healthCheckUrl, { timeout: 2000 });
      return response.status === 200;
    } catch (error) {
      console.warn('Backend services unavailable:', error);
      return false;
    }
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
    saveTransactionToFinance,
    // Utility functions
    checkBackendAvailability
  };
};

export default useModuleIntegration;
