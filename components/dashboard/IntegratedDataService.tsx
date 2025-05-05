import { useState, useEffect } from 'react';
import axios, { AxiosResponse } from 'axios';
import { getSession } from 'next-auth/react';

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
  const [data, setData] = useState<IntegratedDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setIsLoading(true);
        
        // First set mock data for instant UI display (Data Mock First approach)
        setData(mockIntegratedData);
        
        // Type definition for API response
        interface ApiResponse {
          success: boolean;
          data: any;
          message?: string;
        }
        
        // Sesuai standar FARMANESIA-EVO, semua API memerlukan session authentication
        // Kita gunakan axios dengan withCredentials true untuk mengirim cookies
        const axiosConfig = {
          withCredentials: true, // Penting: mengirim cookies dengan permintaan
          headers: {
            'Content-Type': 'application/json'
          }
        };

        // Menggunakan timeout untuk memastikan request tidak tergantung terlalu lama
        const timeoutPromise = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), 8000)
        );
        
        // Mencoba fetch dengan timeout
        try {
          // Membuat array promise untuk semua request API
          // Gunakan endpoint Sequelize untuk integrasi dengan database
          const apiPromises = [
            axios.get<ApiResponse>('/api/reports/integrated-dashboard-sequelize?module=finance', axiosConfig),
            axios.get<ApiResponse>('/api/reports/integrated-dashboard-sequelize?module=inventory', axiosConfig),
            axios.get<ApiResponse>('/api/reports/integrated-dashboard-sequelize?module=purchasing', axiosConfig),
            axios.get<ApiResponse>('/api/reports/integrated-dashboard-sequelize?module=sales', axiosConfig),
            axios.get<ApiResponse>('/api/reports/integrated-dashboard-sequelize?module=employees', axiosConfig),
            axios.get<ApiResponse>('/api/reports/integrated-dashboard-sequelize?module=schedule', axiosConfig)
          ];
          
          // Membungkus semua request dalam Promise.race dengan timeout
          const responses = await Promise.all(
            apiPromises.map(promise => Promise.race([promise, timeoutPromise]) as Promise<AxiosResponse<ApiResponse>>)
          );
          
          // Destructure responses
          const [financeRes, inventoryRes, purchasingRes, salesRes, employeesRes, scheduleRes] = responses;
          
          // Jika semua API calls berhasil, gabungkan data real
          const allSuccess = responses.every(res => res.data && res.data.success);
          
          if (allSuccess) {
            setData({
              finance: financeRes.data.data,
              inventory: inventoryRes.data.data,
              purchasing: purchasingRes.data.data,
              sales: salesRes.data.data,
              employees: employeesRes.data.data,
              schedule: scheduleRes.data.data
            });
            
            // Log success message jika ada
            const messages = responses.map(res => res.data.message).filter(Boolean);
            if (messages.length > 0) {
              console.log('API Messages:', messages);
            }
            
            setError(null);
          } else {
            // Jika ada yang gagal tapi beberapa berhasil, gabungkan data yang berhasil dengan mock data
            const combinedData = { ...mockIntegratedData };
            
            if (financeRes.data?.success) combinedData.finance = financeRes.data.data;
            if (inventoryRes.data?.success) combinedData.inventory = inventoryRes.data.data;
            if (purchasingRes.data?.success) combinedData.purchasing = purchasingRes.data.data;
            if (salesRes.data?.success) combinedData.sales = salesRes.data.data;
            if (employeesRes.data?.success) combinedData.employees = employeesRes.data.data;
            if (scheduleRes.data?.success) combinedData.schedule = scheduleRes.data.data;
            
            setData(combinedData);
            setError('Beberapa data tidak tersedia. Menampilkan data demo untuk sebagian modul.');
          }
        } catch (fetchError) {
          console.error('Error fetching data:', fetchError);
          // Jika gagal, tetap gunakan mock data sesuai pola error resilience
          setError('Gagal memuat data dari server. Menampilkan data demo.');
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
