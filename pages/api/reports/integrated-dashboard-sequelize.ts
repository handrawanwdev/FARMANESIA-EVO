import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";
const { getIntegratedDashboardData } = require('../../../server/sequelize/adapters/bi-dashboard-adapter');

// Membuat local authOptions untuk menghindari masalah circular dependency
// Teknik ini digunakan di modul Finance yang sukses terintegrasi
const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // Local authorize implementation untuk API endpoint
        if (!credentials?.email || !credentials?.password) return null;
        
        // Mock authentication for API
        const mockUsers = [
          {
            id: "1",
            name: "Admin",
            email: "admin@farmanesia.com",
            role: "ADMIN",
            tenantId: "tenant-1"
          },
          {
            id: "5",
            name: "Manager Rudi",
            email: "manager@farmanesia.com",
            role: "MANAGER",
            tenantId: "tenant-1"
          }
        ];
        
        return mockUsers.find(user => user.email === credentials.email) || null;
      }
    })
  ],
  session: { strategy: "jwt" }
};

// Mock data untuk fallback
const mockIntegratedDashboard = {
  finance: {
    totalRevenue: 675800000,
    totalExpenses: 425300000,
    profit: 250500000,
    cashflow: 78420000,
    accounts: {
      receivable: 12450000,
      payable: 34780000
    },
    monthlyData: [
      { month: 'Jan', revenue: 120500000, expenses: 85300000 },
      { month: 'Feb', revenue: 118700000, expenses: 82400000 },
      { month: 'Mar', revenue: 136200000, expenses: 89700000 },
      { month: 'Apr', revenue: 145600000, expenses: 93200000 },
      { month: 'May', revenue: 154800000, expenses: 96700000 }
    ],
    topExpenseCategories: [
      { category: 'Pembelian Produk', amount: 298700000, percentage: 70.2 },
      { category: 'Gaji Karyawan', amount: 85060000, percentage: 20.0 },
      { category: 'Operasional', amount: 25518000, percentage: 6.0 },
      { category: 'Utilitas', amount: 8506000, percentage: 2.0 },
      { category: 'Lain-lain', amount: 7655400, percentage: 1.8 }
    ]
  },
  inventory: {
    totalValue: 143870000,
    totalItems: 1527,
    lowStockItems: 68,
    expiringSoon: 23,
    mostMoving: [
      { productId: 'PROD001', name: 'Paracetamol 500mg', quantity: 2500, value: 12500000 },
      { productId: 'PROD002', name: 'Amoxicillin 500mg', quantity: 1800, value: 9000000 },
      { productId: 'PROD003', name: 'Vitamin C 1000mg', quantity: 2200, value: 11000000 },
      { productId: 'PROD004', name: 'Omeprazole 20mg', quantity: 1500, value: 7500000 },
      { productId: 'PROD005', name: 'Cetirizine 10mg', quantity: 1700, value: 8500000 }
    ],
    inventoryDistribution: [
      { category: 'Antibiotik', value: 45000000, percentage: 31.3 },
      { category: 'Analgesik', value: 32500000, percentage: 22.6 },
      { category: 'Vitamin', value: 28000000, percentage: 19.5 },
      { category: 'Antihistamin', value: 21370000, percentage: 14.9 },
      { category: 'Lain-lain', value: 17000000, percentage: 11.8 }
    ]
  },
  purchasing: {
    totalOrders: 165,
    pendingOrders: 12,
    orderValue: 536450000,
    pendingDeliveries: 8,
    topSuppliers: [
      { supplierId: 'SUP001', name: 'PT Kimia Farma', orderCount: 45, totalValue: 178500000 },
      { supplierId: 'SUP002', name: 'PT Kalbe Farma', orderCount: 38, totalValue: 156700000 },
      { supplierId: 'SUP003', name: 'PT Sanbe Farma', orderCount: 32, totalValue: 125800000 },
      { supplierId: 'SUP004', name: 'PT Dexa Medica', orderCount: 28, totalValue: 48600000 },
      { supplierId: 'SUP005', name: 'PT Phapros', orderCount: 22, totalValue: 26850000 }
    ],
    monthlyPurchases: [
      { month: 'Jan', value: 98500000 },
      { month: 'Feb', value: 86200000 },
      { month: 'Mar', value: 105600000 },
      { month: 'Apr', value: 118700000 },
      { month: 'May', value: 127450000 }
    ]
  },
  sales: {
    totalSales: 827450000,
    salesCount: 5628,
    averageTransactionValue: 147025,
    topProducts: [
      { productId: 'PROD001', name: 'Paracetamol 500mg', quantity: 3250, value: 78000000 },
      { productId: 'PROD003', name: 'Vitamin C 1000mg', quantity: 2860, value: 71500000 },
      { productId: 'PROD002', name: 'Amoxicillin 500mg', quantity: 1950, value: 58500000 },
      { productId: 'PROD006', name: 'Multivitamin Dewasa', quantity: 1750, value: 52500000 },
      { productId: 'PROD005', name: 'Cetirizine 10mg', quantity: 1680, value: 42000000 }
    ],
    dailySales: [
      { date: '2025-04-25', value: 24500000, transactions: 167 },
      { date: '2025-04-26', value: 28700000, transactions: 195 },
      { date: '2025-04-27', value: 18500000, transactions: 126 },
      { date: '2025-04-28', value: 27800000, transactions: 189 },
      { date: '2025-04-29', value: 26950000, transactions: 183 },
      { date: '2025-04-30', value: 29300000, transactions: 199 },
      { date: '2025-05-01', value: 32100000, transactions: 218 }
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
      { department: 'Farmasi', count: 18, percentage: 38.3 },
      { department: 'Kasir', count: 12, percentage: 25.5 },
      { department: 'Administrasi', count: 8, percentage: 17.0 },
      { department: 'Gudang', count: 5, percentage: 10.6 },
      { department: 'Manajemen', count: 4, percentage: 8.5 }
    ],
    topPerformers: [
      { employeeId: 'EMP023', name: 'Rina Wati', department: 'Farmasi', performance: 95.8 },
      { employeeId: 'EMP015', name: 'Budi Santoso', department: 'Administrasi', performance: 94.6 },
      { employeeId: 'EMP008', name: 'Ahmad Rifai', department: 'Kasir', performance: 93.2 },
      { employeeId: 'EMP032', name: 'Siti Nurhaliza', department: 'Farmasi', performance: 92.7 },
      { employeeId: 'EMP044', name: 'Dodi Pratama', department: 'Gudang', performance: 91.5 }
    ]
  },
  schedule: {
    todayAppointments: 18,
    upcomingAppointments: 47,
    completedAppointments: 8,
    cancellationRate: 5.7,
    appointmentsByDay: [
      { day: 'Mon', count: 18 },
      { day: 'Tue', count: 15 },
      { day: 'Wed', count: 24 },
      { day: 'Thu', count: 20 },
      { day: 'Fri', count: 26 },
      { day: 'Sat', count: 28 },
      { day: 'Sun', count: 14 }
    ]
  }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Memeriksa autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    // Development mode flag - mengizinkan akses tanpa session untuk development
    const isDevelopmentMode = process.env.NODE_ENV === 'development';
    
    // Dalam development mode, kita bisa bypass autentikasi - tetapi tetap log untuk debugging
    if (!session && !isDevelopmentMode) {
      console.log('Error: Unauthorized access attempt to integrated dashboard API');
      return res.status(401).json({ 
        success: false,
        message: 'Unauthorized: Session tidak valid'
      });
    }
    
    // Log untuk debugging
    if (isDevelopmentMode && !session) {
      console.log('Warning: Development mode - allowing access without valid session');
    }
    
    // Memeriksa metode permintaan
    if (req.method !== 'GET') {
      return res.status(405).json({ 
        success: false,
        message: 'Method Not Allowed'
      });
    }
    
    // Mendapatkan parameter modul dari query
    const { module } = req.query;
    const moduleStr = module as string | undefined;
    
    // Mendapatkan tenantId dari session atau nilai default untuk development
    const tenantId = session?.user?.tenantId || 'tenant-1';
    
    try {
      // Mendapatkan data terintegrasi dari database menggunakan adapter Sequelize
      const data = await getIntegratedDashboardData(tenantId, moduleStr);
      
      // Jika data tidak tersedia, fallback ke mock data
      if (!data) {
        if (moduleStr) {
          return res.status(200).json({
            success: true,
            data: mockIntegratedDashboard[moduleStr] || {},
            message: 'Menampilkan data mock, database tidak tersedia'
          });
        } else {
          return res.status(200).json({
            success: true,
            data: mockIntegratedDashboard,
            message: 'Menampilkan data mock, database tidak tersedia'
          });
        }
      }
      
      // Mengembalikan data dari database
      return res.status(200).json({
        success: true,
        data,
        message: 'Data dashboard berhasil diambil'
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      
      // Fallback ke mock data jika database error
      if (moduleStr) {
        return res.status(200).json({
          success: true,
          data: mockIntegratedDashboard[moduleStr] || {},
          message: 'Menampilkan data mock, terjadi error pada database'
        });
      } else {
        return res.status(200).json({
          success: true,
          data: mockIntegratedDashboard,
          message: 'Menampilkan data mock, terjadi error pada database'
        });
      }
    }
  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: String(error)
    });
  }
}
