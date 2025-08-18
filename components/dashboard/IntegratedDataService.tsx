import { useState, useEffect } from 'react';
import axios, { AxiosResponse, AxiosInstance } from 'axios';
import { getSession } from 'next-auth/react';

// Buat instance axios khusus dengan timeout yang lebih lama dan retry logic
const createApiClient = (baseURL = '') => {
  const instance = axios.create({
    baseURL,
    timeout: 120000, // 120 detik timeout
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    }
  });

  // Tambah interceptor untuk handle retry
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const config = error.config;
      
      // Jika error bukan timeout atau 5xx, lewati retry
      const isTimeoutError = error.code === 'ECONNABORTED';
      const isServerError = error.response && error.response.status >= 500;
      
      if (!isTimeoutError && !isServerError) {
        return Promise.reject(error);
      }
      
      // Cek apakah sudah melebihi jumlah maksimum percobaan
      config.__retryCount = config.__retryCount || 0;
      if (config.__retryCount >= 2) { // Maksimum 2 kali retry
        return Promise.reject(error);
      }
      
      // Tunggu sebentar sebelum retry (exponential backoff)
      const delay = Math.pow(2, config.__retryCount) * 1000;
      config.__retryCount++;
      
      await new Promise(resolve => setTimeout(resolve, delay));
      return instance(config);
    }
  );

  return instance;
};

const apiClient = createApiClient();

// Mendefinisikan tipe data untuk semua modul yang terintegrasi
export interface IntegratedDashboardData {
  // Finance data
  finance: {
    totalRevenue: number;
    totalExpenses: number;
    profit: number;
    cashflow: number;
    accounts: {
      receivable: number;
      payable: number;
    };
    monthlyData: {
      month: string;
      revenue: number;
      expenses: number;
    }[];
    topExpenseCategories: {
      category: string;
      amount: number;
      percentage: number;
    }[];
  };
  
  // Inventory data
  inventory: {
    totalValue: number;
    totalItems: number;
    lowStockItems: number;
    expiringSoon: number;
    mostMoving: {
      productId: string;
      name: string;
      quantity: number;
      value: number;
    }[];
    inventoryDistribution: {
      category: string;
      value: number;
      percentage: number;
    }[];
  };
  
  // Purchasing data
  purchasing: {
    totalOrders: number;
    pendingOrders: number;
    orderValue: number;
    pendingDeliveries: number;
    topSuppliers: {
      supplierId: string;
      name: string;
      orderCount: number;
      totalValue: number;
    }[];
    monthlyPurchases: {
      month: string;
      value: number;
    }[];
  };
  
  // Sales data
  sales: {
    totalSales: number;
    salesCount: number;
    averageTransactionValue: number;
    topProducts: {
      productId: string;
      name: string;
      quantity: number;
      value: number;
    }[];
    dailySales: {
      date: string;
      value: number;
      transactions: number;
    }[];
  };
  
  // HR/Employees data
  employees: {
    totalEmployees: number;
    attendance: {
      present: number;
      absent: number;
      leave: number;
      percentage: number;
    };
    departmentDistribution: {
      department: string;
      count: number;
      percentage: number;
    }[];
    topPerformers: {
      employeeId: string;
      name: string;
      department: string;
      performance: number;
    }[];
  };
  
  // Schedule & appointments
  schedule: {
    todayAppointments: number;
    upcomingAppointments: number;
    completedAppointments: number;
    cancellationRate: number;
    appointmentsByDay: {
      day: string;
      count: number;
    }[];
  };
}

// Mock data fallback mengikuti pendekatan "Data Mock First"
const mockIntegratedData: IntegratedDashboardData = {
  finance: {
    totalRevenue: 675800000,
    totalExpenses: 425300000,
    profit: 250500000,
    cashflow: 178400000,
    accounts: {
      receivable: 87600000,
      payable: 65400000
    },
    monthlyData: [
      { month: 'Jan', revenue: 52450000, expenses: 31750000 },
      { month: 'Feb', revenue: 48900000, expenses: 33200000 },
      { month: 'Mar', revenue: 57800000, expenses: 35600000 },
      { month: 'Apr', revenue: 61200000, expenses: 38400000 },
      { month: 'May', revenue: 59500000, expenses: 37800000 },
      { month: 'Jun', revenue: 63700000, expenses: 39500000 }
    ],
    topExpenseCategories: [
      { category: 'Inventory Purchases', amount: 215600000, percentage: 50.7 },
      { category: 'Salaries', amount: 95800000, percentage: 22.5 },
      { category: 'Operational Costs', amount: 42500000, percentage: 10 },
      { category: 'Marketing', amount: 38700000, percentage: 9.1 },
      { category: 'Utilities', amount: 32700000, percentage: 7.7 }
    ]
  },
  inventory: {
    totalValue: 387500000,
    totalItems: 2578,
    lowStockItems: 42,
    expiringSoon: 27,
    mostMoving: [
      { productId: 'MED001', name: 'Paracetamol 500mg', quantity: 1205, value: 18075000 },
      { productId: 'MED002', name: 'Amoxicillin 500mg', quantity: 876, value: 21900000 },
      { productId: 'MED003', name: 'Cetirizine 10mg', quantity: 743, value: 14860000 },
      { productId: 'MED004', name: 'Vitamin C 1000mg', quantity: 691, value: 17275000 },
      { productId: 'MED005', name: 'Omeprazole 20mg', quantity: 652, value: 19560000 }
    ],
    inventoryDistribution: [
      { category: 'Antibiotics', value: 87500000, percentage: 22.6 },
      { category: 'Analgesics', value: 76300000, percentage: 19.7 },
      { category: 'Vitamins', value: 65400000, percentage: 16.9 },
      { category: 'Antihypertensives', value: 58700000, percentage: 15.1 },
      { category: 'Antihistamines', value: 43200000, percentage: 11.1 },
      { category: 'Others', value: 56400000, percentage: 14.6 }
    ]
  },
  purchasing: {
    totalOrders: 186,
    pendingOrders: 23,
    orderValue: 127500000,
    pendingDeliveries: 18,
    topSuppliers: [
      { supplierId: 'SUP001', name: 'PT Kimia Farma', orderCount: 32, totalValue: 43200000 },
      { supplierId: 'SUP002', name: 'PT Kalbe Farma', orderCount: 28, totalValue: 37500000 },
      { supplierId: 'SUP003', name: 'PT Dexa Medica', orderCount: 22, totalValue: 29700000 },
      { supplierId: 'SUP004', name: 'PT Sanbe Farma', orderCount: 18, totalValue: 24300000 },
      { supplierId: 'SUP005', name: 'PT Pharos', orderCount: 15, totalValue: 20250000 }
    ],
    monthlyPurchases: [
      { month: 'Jan', value: 37500000 },
      { month: 'Feb', value: 32400000 },
      { month: 'Mar', value: 42100000 },
      { month: 'Apr', value: 39800000 },
      { month: 'May', value: 44600000 },
      { month: 'Jun', value: 38700000 }
    ]
  },
  sales: {
    totalSales: 587400000,
    salesCount: 7836,
    averageTransactionValue: 74962,
    topProducts: [
      { productId: 'MED001', name: 'Paracetamol 500mg', quantity: 1205, value: 36150000 },
      { productId: 'MED002', name: 'Amoxicillin 500mg', quantity: 876, value: 35040000 },
      { productId: 'MED003', name: 'Cetirizine 10mg', quantity: 743, value: 29720000 },
      { productId: 'MED006', name: 'Simvastatin 20mg', quantity: 621, value: 37260000 },
      { productId: 'MED007', name: 'Amlodipine 10mg', quantity: 594, value: 35640000 }
    ],
    dailySales: [
      { date: '2025-04-29', value: 7650000, transactions: 102 },
      { date: '2025-04-30', value: 8240000, transactions: 110 },
      { date: '2025-05-01', value: 9170000, transactions: 122 },
      { date: '2025-05-02', value: 8760000, transactions: 117 },
      { date: '2025-05-03', value: 6430000, transactions: 86 },
      { date: '2025-05-04', value: 5820000, transactions: 78 },
      { date: '2025-05-05', value: 7380000, transactions: 98 }
    ]
  },
  employees: {
    totalEmployees: 47,
    attendance: {
      present: 42,
      absent: 2,
      leave: 3,
      percentage: 89.4
    },
    departmentDistribution: [
      { department: 'Pharmacy', count: 18, percentage: 38.3 },
      { department: 'Administration', count: 8, percentage: 17.0 },
      { department: 'Inventory', count: 7, percentage: 14.9 },
      { department: 'Cashier', count: 6, percentage: 12.8 },
      { department: 'Management', count: 5, percentage: 10.6 },
      { department: 'Other', count: 3, percentage: 6.4 }
    ],
    topPerformers: [
      { employeeId: 'EMP001', name: 'Budi Santoso', department: 'Pharmacy', performance: 96 },
      { employeeId: 'EMP002', name: 'Siti Rahayu', department: 'Management', performance: 94 },
      { employeeId: 'EMP003', name: 'Ahmad Wijaya', department: 'Inventory', performance: 92 },
      { employeeId: 'EMP004', name: 'Dewi Sari', department: 'Pharmacy', performance: 90 },
      { employeeId: 'EMP005', name: 'Rudi Hartono', department: 'Administration', performance: 89 }
    ]
  },
  schedule: {
    todayAppointments: 18,
    upcomingAppointments: 47,
    completedAppointments: 8,
    cancellationRate: 5.7,
    appointmentsByDay: [
      { day: 'Mon', count: 22 },
      { day: 'Tue', count: 19 },
      { day: 'Wed', count: 24 },
      { day: 'Thu', count: 20 },
      { day: 'Fri', count: 26 },
      { day: 'Sat', count: 28 },
      { day: 'Sun', count: 14 }
    ]
  }
};

export function useIntegratedDashboardData() {
  const [data, setData] = useState<IntegratedDashboardData>(mockIntegratedData);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [systemStatus, setSystemStatus] = useState<{
    apiReady: boolean;
    sequelizeReady: boolean;
    cacheReady: boolean;
    modulesReady: Record<string, boolean>;
    lastRefresh: string;
  }>({
    apiReady: false,
    sequelizeReady: false,
    cacheReady: false,
    modulesReady: {},
    lastRefresh: new Date().toISOString()
  });

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setIsLoading(true);
        
        // First set mock data for instant UI display (Data Mock First approach)
        setData(mockIntegratedData);

        // In development mode, only use mock data without API calls
        const isDevelopment = process.env.NODE_ENV === 'development';
        if (isDevelopment) {
          console.log('Running in development mode - using mock data only');
          setIsLoading(false);
          return; // Exit early and don't make API calls
        }
        
        // Type definition for API response
        interface ApiResponse {
          success: boolean;
          data: any;
          message?: string;
          isFromCache?: boolean;
        }
        
        // Fungsi helper untuk fetching dengan retry mechanism dan exponential backoff
        const fetchWithRetry = async (url: string, config: any, retries: number = 3): Promise<AxiosResponse<ApiResponse>> => {
          let lastError: any;
          let baseDelay = 1000; // 1 detik delay awal
          
          for (let i = 0; i <= retries; i++) {
            try {
              // Tambah timeout lebih lama untuk mencegah request timeout
              const requestConfig = {
                ...config,
                timeout: 60000, // 60 detik timeout untuk memberikan waktu lebih lama
              };
              console.log('Request config timeout:', requestConfig.timeout);
              
              // Gunakan instance apiClient khusus bukannya axios global
              return await apiClient.get(url, requestConfig);
            } catch (error: any) {
              console.warn(`Attempt ${i+1}/${retries+1} failed for ${url}:`, error);
              lastError = error;
              
              // Ambil informasi error lebih detail untuk logging
              const errorInfo = {
                message: error.message,
                url,
                status: error.response?.status,
                isNetworkError: error.message === 'Network Error',
                timestamp: new Date().toISOString()
              };
              
              console.warn('Detailed error info:', errorInfo);
              
              if (i < retries) {
                // Exponential backoff: 1s, 2s, 4s...
                const delay = baseDelay * Math.pow(2, i);
                console.log(`Retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
              }
            }
          }
          
          throw lastError;
        };
        
        // Helper untuk memeriksa apakah error adalah Network Error
        const isNetworkError = (error: any): boolean => {
          return error?.message === 'Network Error' || 
                 error?.code === 'ECONNABORTED' || 
                 error?.code === 'ETIMEDOUT' ||
                 !navigator.onLine;
        };
        
        // Helper untuk mengganti endpoint ke Sequelize jika yang lain gagal
        const trySequelizeEndpoint = async (originalUrl: string, config: any): Promise<AxiosResponse<ApiResponse>> => {
          // Jika URL sudah menggunakan endpoint Sequelize, jangan ganti
          if (originalUrl.includes('sequelize')) {
            throw new Error('Sequelize endpoint already used and failed');
          }
          
          // Ganti URL untuk menggunakan endpoint Sequelize
          const sequelizeUrl = originalUrl.replace('/integrated-dashboard', '/integrated-dashboard-sequelize');
          console.log(`Trying Sequelize endpoint: ${sequelizeUrl}`);
          
          // Buat instance Axios khusus dengan timeout yang lebih lama
          const axiosInstance = axios.create({
            timeout: 60000 // 60 detik timeout
          });
          return await axiosInstance.get(sequelizeUrl, config);
        };
        
        // Sesuai standar FARMANESIA-EVO, semua API memerlukan session authentication
        const session = await getSession();
        
        // Handle session token dengan aman (berbagai versi next-auth)
        // @ts-ignore - Mengabaikan type error untuk kompatibilitas
        const token = session?.accessToken || session?.token?.accessToken || '';
        
        // Siapkan konfigurasi axios dengan headers dan timeout
        const axiosConfig = {
          headers: {
            Authorization: token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json'
          },
          timeout: 60000 // 60 detik timeout yang lebih lama
        };

        // Check if API server is available first before making multiple calls
        try {
          // Ping API server health endpoint first
          await axios.get('/api/health', { timeout: 5000 }).catch(() => {
            // Jika health endpoint tidak tersedia, coba endpoint alternatif
            return axios.get('/api', { timeout: 5000 });
          });
          
          // Definisikan modules untuk dashboard
          const modules = ['finance', 'inventory', 'purchasing', 'sales', 'employees', 'schedule'];
          
          // Gunakan individual try-catch untuk setiap request untuk mengisolasi error
          const results: Record<string, any> = {};
          const errors: string[] = [];
          const moduleSources: Record<string, string> = {}; // Untuk melacak sumber data (API/mock/cache)
          
          // Fungsi untuk mencoba mengambil data modul dengan fallback dan logging yang lebih baik
          const fetchModuleData = async (module: string): Promise<any> => {
            try {
              // Coba endpoint Sequelize terlebih dahulu (yang sudah dioptimasi)
              const sequelizeEndpoint = `/api/reports/integrated-dashboard-sequelize?module=${module}`;
              
              // Set timeout yang lebih lama (30 detik) untuk dashboard yang kompleks
              try {
                // Coba endpoint utama dulu
                const response = await apiClient.get(sequelizeEndpoint, {
                  ...axiosConfig,
                  headers: {
                    ...axiosConfig?.headers,
                    'X-Requested-With': 'XMLHttpRequest'
                  },
                  // Set timeout yang lebih spesifik per request
                  timeout: 45000 // 45 detik per request
                });
                
                if (response.data?.success) {
                  moduleSources[module] = response.data.isFromCache ? 'cache' : 'api';
                  return response.data.data || null;
                }
                
                throw new Error('Invalid response format from server');
              } catch (error) {
                console.warn(`Primary endpoint failed for ${module}:`, error);
                
                // Coba endpoint legacy sebagai fallback
                try {
                  const legacyEndpoint = `/api/reports/integrated-dashboard?module=${module}`;
                  const legacyResponse = await apiClient.get(legacyEndpoint, {
                    ...axiosConfig,
                    headers: {
                      ...axiosConfig?.headers,
                      'X-Requested-With': 'XMLHttpRequest'
                    },
                    timeout: 30000 // 30 detik untuk legacy endpoint
                  });
                  
                  if (legacyResponse.data?.success) {
                    moduleSources[module] = 'api-legacy';
                    return legacyResponse.data.data || null;
                  }
                  
                  throw new Error('Invalid response format from legacy endpoint');
                } catch (legacyError) {
                  console.warn(`Legacy endpoint also failed for ${module}:`, legacyError);
                  throw error; // Re-throw error as fallback
                }
              }
            } catch (error) {
              console.warn(`Using fallback data for ${module} due to:`, error);
              errors.push(`Module ${module}: ${error instanceof Error ? error.message : 'Unknown error'}`);
              moduleSources[module] = 'mock (fallback)';
              return mockIntegratedData[module as keyof typeof mockIntegratedData] || null;
            }
          };
          
          // Fetch data untuk setiap modul secara paralel tapi dengan penanganan error yang terisolasi
          const modulePromises = modules.map(async (module) => {
            try {
              const moduleData = await fetchModuleData(module);
              results[module] = moduleData;
              return { module, data: moduleData, success: true };
            } catch (error) {
              console.error(`Error fetching ${module} data:`, error);
              return { module, data: null, success: false, error };
            }
          });
          
          // Tunggu semua modul selesai diproses dengan timeout
          await Promise.race([
            Promise.all(modulePromises),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Module data fetch timeout')), 30000))
          ]);
          
          // Log sumber data untuk setiap modul
          console.log('Module data sources:', moduleSources);
          
          // Hitung statistik untuk reporting
          const stats = {
            fromApi: Object.values(moduleSources).filter(src => src.includes('api')).length,
            fromCache: Object.values(moduleSources).filter(src => src === 'cache').length,
            fromMock: Object.values(moduleSources).filter(src => src.includes('mock')).length
          };
          console.log('Data source stats:', stats);
          
          // Bangun integrated data dari hasil yang berhasil diambil dan fallback ke mock data untuk yang gagal
          const integratedData: IntegratedDashboardData = {
            finance: results.finance || mockIntegratedData.finance,
            inventory: results.inventory || mockIntegratedData.inventory,
            purchasing: results.purchasing || mockIntegratedData.purchasing,
            sales: results.sales || mockIntegratedData.sales,
            employees: results.employees || mockIntegratedData.employees,
            schedule: results.schedule || mockIntegratedData.schedule
          };
          
          setData(integratedData);
          
          // Set error message jika ada modul yang gagal
          if (errors.length > 0) {
            if (errors.length === modules.length) {
              setError('Gagal memuat semua data. Menampilkan data demo.');
            } else {
              setError(`${errors.length} dari ${modules.length} modul gagal dimuat. Menampilkan data demo untuk modul tersebut.`);
            }
            console.warn('Module errors:', errors);
          } else {
            setError(null);
          }
        } catch (serverError) {
          console.error('Server tidak tersedia:', serverError);
          setError('Server tidak dapat dijangkau. Menampilkan data demo.');
          // Tetap gunakan mock data jika server tidak tersedia
        }
      } catch (err) {
        console.error('Critical error in integrated dashboard data:', err);
        // Sesuai dengan error resilience pattern, tetap gunakan mock data sebagai fallback
        setError('Terjadi kesalahan sistem. Menampilkan data demo.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
    
    // Set up polling untuk refresh data real-time setiap 5 menit
    const intervalId = setInterval(() => {
      setRefreshKey(prev => prev + 1);
      fetchAllData();
    }, 5 * 60 * 1000);
    
    return () => clearInterval(intervalId);
  }, [refreshKey]);

  // Fungsi untuk manual refresh
  const refreshData = () => {
    setRefreshKey(prev => prev + 1);
  };

  return { data, isLoading, error, refreshData };
}
