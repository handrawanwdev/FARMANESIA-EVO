import React, { useState, useEffect } from "react";
import type { NextPage } from "next";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { 
  FaChartLine, FaBoxOpen, FaShoppingCart, FaUsers, FaMoneyBillWave, 
  FaCalendarAlt, FaLock, FaSpinner, FaFileInvoiceDollar, FaHandHoldingUsd,
  FaArrowUp, FaArrowDown, FaSyncAlt, FaEllipsisH, FaBell, FaSearch
} from "react-icons/fa";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, BarChart, Bar, LineChart, Line
} from 'recharts';

// Import layout component with dynamic import
const FarmanesiaDashboardLayout = dynamic(
  () => import("@/components/layouts/farmanesia-dashboard-layout"),
  { ssr: false }
);

// Define types for dashboard data
interface MetricsData {
  totalSales: number;
  inventoryValue: number;
  accountsReceivable: number;
  accountsPayable: number;
  totalOrders: number;
}

interface InvoiceData {
  totalInvoices: number;
  totalUnpaid: number;
  overdueInvoices: number;
}

interface TransactionDataItem {
  date: string;
  sales: number;
  purchases: number;
}

interface DistributionDataItem {
  name: string;
  value: number;
  color: string;
}

interface RecentActivity {
  id: string;
  type: 'sale' | 'purchase' | 'return' | 'payment';
  title: string;
  message?: string;
  time: string;
  user: string;
  amount?: number;
  status?: 'completed' | 'processing' | 'pending';
}

const Dashboard: NextPage = () => {
  const router = useRouter();
  
  // Role-based redirects following the system's URL structure
  const [userRole, setUserRole] = useState<string>("ADMIN");
  const [redirectPath, setRedirectPath] = useState<string>("/dashboard");
  
  useEffect(() => {
    switch(userRole) {
      case "ADMIN":
        setRedirectPath("/admins/dashboard");
        break;
      case "MANAGER":
        setRedirectPath("/admin/dashboard");
        break;
      case "PHARMACIST":
        setRedirectPath("/inventory");
        break;
      case "CASHIER":
        setRedirectPath("/pos/kasir");
        break;
      default:
        setRedirectPath("/dashboard");
    }
  }, [userRole]);
  
  // Get current date and time
  const [currentDateTime, setCurrentDateTime] = useState(new Date());
  
  // Update current time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);
  
  // Format date options with correct TypeScript types
  const dateOptions: Intl.DateTimeFormatOptions = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit'
  };

  // State untuk loading dan error
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  
  // Custom styling untuk scrollbar khusus merah-oranye
  const customScrollbarStyles = `
    .custom-scrollbar::-webkit-scrollbar {
      width: 8px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: #fee2e2;
      border-radius: 10px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: linear-gradient(to bottom, #ef4444, #f97316);
      border-radius: 10px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover {
      background: linear-gradient(to bottom, #dc2626, #ea580c);
    }
  `;

  // Format currency helper
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };
  
  // Mock data untuk dashboard
  const [metricsData, setMetricsData] = useState<MetricsData>({
    totalSales: 45750000,
    inventoryValue: 68290000,
    accountsReceivable: 7640000,
    accountsPayable: 12530000,
    totalOrders: 127
  });

  const [transactionData, setTransactionData] = useState<TransactionDataItem[]>([
    { date: '01 Apr', sales: 5200000, purchases: 3100000 },
    { date: '02 Apr', sales: 4800000, purchases: 2900000 },
    { date: '03 Apr', sales: 6700000, purchases: 4200000 },
    { date: '04 Apr', sales: 5900000, purchases: 3500000 },
    { date: '05 Apr', sales: 7800000, purchases: 4800000 },
    { date: '06 Apr', sales: 8900000, purchases: 5100000 },
    { date: '07 Apr', sales: 7500000, purchases: 4500000 },
  ]);

  const [distributionData, setDistributionData] = useState<DistributionDataItem[]>([
    { name: 'Obat Resep', value: 45, color: '#ef4444' },
    { name: 'OTC', value: 30, color: '#f97316' },
    { name: 'Nutrisi', value: 15, color: '#fb923c' },
    { name: 'Alat Medis', value: 10, color: '#fca5a5' },
  ]);

  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    totalInvoices: 48,
    totalUnpaid: 15650000,
    overdueInvoices: 5
  });

  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([
    { 
      id: '1', 
      type: 'sale', 
      title: 'Penjualan Selesai', 
      message: 'Invoice #FA-2023-0458 telah dibayar lunas', 
      time: '10 menit yang lalu',
      user: 'Ratna Ayu',
      amount: 2450000,
      status: 'completed'
    },
    { 
      id: '2', 
      type: 'purchase', 
      title: 'Pembelian Stok', 
      message: 'PO #PO-2023-089 dari PT Distributor Medika', 
      time: '45 menit yang lalu',
      user: 'Budi Darmawan',
      amount: 8700000,
      status: 'processing'
    },
    { 
      id: '3', 
      type: 'return', 
      title: 'Pengembalian Barang', 
      message: 'Retur untuk 5 item kedaluwarsa', 
      time: '1 jam yang lalu',
      user: 'Dr. Sintya',
      amount: 1200000,
      status: 'pending'
    },
    { 
      id: '4', 
      type: 'payment', 
      title: 'Pembayaran Supplier', 
      message: 'Transfer ke PT Pharma Utama', 
      time: '3 jam yang lalu',
      user: 'Ratna Ayu',
      amount: 5430000,
      status: 'completed'
    },
    { 
      id: '5', 
      type: 'sale', 
      title: 'Penjualan Baru', 
      message: 'Invoice #FA-2023-0459 terbit', 
      time: '5 jam yang lalu',
      user: 'Ratna Ayu',
      amount: 870000,
      status: 'pending'
    },
  ]);

  // Fungsi navigasi ke modul terkait berdasarkan jenis data
  const navigateToModule = (moduleType: string, id?: string) => {
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      
      switch(moduleType) {
        case 'transactions':
          router.push('/pos/transaksi');
          break;
        case 'inventory':
          router.push('/inventory');
          break;
        case 'finance':
          router.push('/finance/laporan');
          break;
        case 'invoice':
          if (id) {
            router.push(`/finance/invoices/${id}`);
          } else {
            router.push('/finance/invoices');
          }
          break;
        case 'purchases':
          router.push('/pembelian');
          break;
        case 'activities':
          router.push('/activities');
          break;
        case 'staff':
          router.push('/staff');
          break;
        default:
          router.push('/dashboard');
      }
    }, 800); // Simulasi loading saat navigasi
  };
  
  // Filter transaksi berdasarkan periode
  const filterTransactions = (period: string) => {
    setIsLoading(true);
    
    setTimeout(() => {
      if (period === 'weekly') {
        setTransactionData([
          { date: '01 Apr', sales: 5200000, purchases: 3100000 },
          { date: '02 Apr', sales: 4800000, purchases: 2900000 },
          { date: '03 Apr', sales: 6700000, purchases: 4200000 },
          { date: '04 Apr', sales: 5900000, purchases: 3500000 },
          { date: '05 Apr', sales: 7800000, purchases: 4800000 },
          { date: '06 Apr', sales: 8900000, purchases: 5100000 },
          { date: '07 Apr', sales: 7500000, purchases: 4500000 },
        ]);
      } else if (period === 'monthly') {
        setTransactionData([
          { date: 'Jan', sales: 42500000, purchases: 25100000 },
          { date: 'Feb', sales: 38700000, purchases: 22900000 },
          { date: 'Mar', sales: 56500000, purchases: 32200000 },
          { date: 'Apr', sales: 47500000, purchases: 27800000 },
        ]);
      }
      setIsLoading(false);
    }, 600);
  };
  
  // Refresh data specific chart
  const refreshChartData = (chartType: string) => {
    setIsLoading(true);
    
    setTimeout(() => {
      if (chartType === 'distribution') {
        // Mengacak ulang nilai distribusi untuk simulasi refresh
        setDistributionData([
          { name: 'Obat Resep', value: Math.floor(Math.random() * 30) + 30, color: '#ef4444' },
          { name: 'OTC', value: Math.floor(Math.random() * 20) + 20, color: '#f97316' },
          { name: 'Nutrisi', value: Math.floor(Math.random() * 10) + 10, color: '#fb923c' },
          { name: 'Alat Medis', value: Math.floor(Math.random() * 10) + 5, color: '#fca5a5' },
        ]);
      }
      setIsLoading(false);
    }, 800);
  };
  
  // Mendapatkan data dari API
  const fetchDashboardData = async () => {
    try {
      // Menggunakan setTimeout untuk mensimulasikan loading state
      setIsLoading(true);
      
      // Di implementasi nyata, ini akan melakukan pemanggilan ke API
      setTimeout(() => {
        setIsLoading(false);
      }, 1500);
      
      // Dalam versi produksi, data ini akan diambil dari API
      // const response = await axios.get('/api/finance/summary');
      // const data = response.data;
      // setMetricsData(data.metrics);
      // setTransactionData(data.transactions);
      // setDistributionData(data.distribution);
      // setInvoiceData(data.invoices);
      // setRecentActivities(data.activities);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setIsLoading(false);
      setHasError(true);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [userRole]);

  return (
    <>
      <style jsx global>{customScrollbarStyles}</style>
      <FarmanesiaDashboardLayout title="Dashboard Farmanesia">
        {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-white bg-opacity-80 z-50 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block p-4 mb-4 bg-gradient-to-r from-red-500 to-orange-500 rounded-full animate-pulse">
              <FaSpinner className="animate-spin text-white text-2xl" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700">Memuat Dashboard...</h3>
            <p className="text-gray-500 text-sm mt-2">Mohon tunggu sebentar</p>
          </div>
        </div>
      )}
      
      {/* Error state */}
      {hasError && (
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl mb-6 mx-6">
          <div className="flex items-center">
            <div className="bg-red-100 p-2 rounded-full">
              <FaBell className="text-red-500" />
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-semibold text-red-800">Terjadi Kesalahan</h3>
              <p className="text-red-600">Tidak dapat memuat data dashboard. Silakan refresh halaman atau hubungi administrator.</p>
            </div>
          </div>
          <div className="mt-4">
            <button 
              onClick={() => fetchDashboardData()} 
              className="px-4 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-md hover:opacity-90 shadow-sm"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      )}

      <div className="p-6 bg-gray-50 min-h-screen">
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2 flex items-center">
              <span className="bg-gradient-to-r from-red-500 to-orange-500 w-2 h-8 rounded mr-3"></span>
              Dashboard FARMANESIA
            </h1>
            <div className="flex items-center text-gray-500">
              <FaCalendarAlt className="mr-2 text-red-500" />
              <p>
                {currentDateTime.toLocaleDateString('id-ID', dateOptions)} | 
                <span className="text-orange-500 font-medium ml-1">{currentDateTime.toLocaleTimeString('id-ID', timeOptions)}</span>
              </p>
            </div>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-4">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Cari..." 
                className="pl-10 pr-4 py-2 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
            </div>
            <div className="relative">
              <div 
              onClick={() => navigateToModule('finance')}
              className="bg-white rounded-lg shadow-sm p-2.5 flex items-center justify-center gap-2 text-gray-600 hover:bg-gray-50 transition-colors rounded-full cursor-pointer"
            >
              <FaChartLine className="text-red-500" />
              <span className="text-sm font-medium">Lihat Laporan</span>
            </div>
            </div>
            <div className="relative">
              <div className="p-2 bg-white rounded-full shadow-sm hover:shadow-md transition-all cursor-pointer">
                <FaBell className="text-gray-500" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">3</span>
              </div>
            </div>
            <div className="flex items-center bg-gradient-to-r from-red-500 to-orange-500 px-4 py-2 rounded-lg text-white shadow-md">
              <div className="mr-2">
                <div className="font-bold">{userRole}</div>
                <div className="text-xs opacity-80">{redirectPath}</div>
              </div>
              <div className="bg-white text-red-500 w-8 h-8 rounded-full flex items-center justify-center font-bold">AS</div>
            </div>
          </div>
        </div>
        
        {/* Metrics Cards - 4 cards dengan lebar yang sama */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          {/* Card 1: Total Sales */}
          <div onClick={() => navigateToModule('transactions')} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group cursor-pointer">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 mb-1">Total Sales</span>
                  <span className="text-2xl font-bold text-gray-800">{formatCurrency(metricsData.totalSales)}</span>
                </div>
                <div className="bg-gradient-to-br from-red-500 to-orange-500 p-3 rounded-lg text-white shadow-md group-hover:scale-110 transition-all duration-300">
                  <FaShoppingCart className="text-xl" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <div className="flex items-center text-green-600">
                  <FaArrowUp className="mr-1" />
                  <span>12.5%</span>
                </div>
                <span className="ml-2 text-gray-500">dari bulan lalu</span>
              </div>
            </div>
            <div className="h-2 w-full bg-gradient-to-r from-red-500 to-orange-500"></div>
          </div>
          
          {/* Card 2: Inventory Value */}
          <div onClick={() => navigateToModule('inventory')} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group cursor-pointer">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 mb-1">Nilai Inventaris</span>
                  <span className="text-2xl font-bold text-gray-800">{formatCurrency(metricsData.inventoryValue)}</span>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-red-400 p-3 rounded-lg text-white shadow-md group-hover:scale-110 transition-all duration-300">
                  <FaBoxOpen className="text-xl" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <div className="flex items-center text-green-600">
                  <FaArrowUp className="mr-1" />
                  <span>3.2%</span>
                </div>
                <span className="ml-2 text-gray-500">dari bulan lalu</span>
              </div>
            </div>
            <div className="h-2 w-full bg-gradient-to-r from-orange-500 to-red-500"></div>
          </div>
          
          {/* Card 3: Accounts Receivable */}
          <div onClick={() => navigateToModule('finance')} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group cursor-pointer">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 mb-1">Piutang Dagang</span>
                  <span className="text-2xl font-bold text-gray-800">{formatCurrency(metricsData.accountsReceivable)}</span>
                </div>
                <div className="bg-gradient-to-br from-red-400 to-red-600 p-3 rounded-lg text-white shadow-md group-hover:scale-110 transition-all duration-300">
                  <FaHandHoldingUsd className="text-xl" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <div className="flex items-center text-red-600">
                  <FaArrowDown className="mr-1" />
                  <span>1.5%</span>
                </div>
                <span className="ml-2 text-gray-500">dari bulan lalu</span>
              </div>
            </div>
            <div className="h-2 w-full bg-gradient-to-r from-red-400 to-red-600"></div>
          </div>
          
          {/* Card 4: Accounts Payable */}
          <div onClick={() => navigateToModule('purchases')} className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group cursor-pointer">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-500 mb-1">Hutang Dagang</span>
                  <span className="text-2xl font-bold text-gray-800">{formatCurrency(metricsData.accountsPayable)}</span>
                </div>
                <div className="bg-gradient-to-br from-orange-400 to-orange-600 p-3 rounded-lg text-white shadow-md group-hover:scale-110 transition-all duration-300">
                  <FaMoneyBillWave className="text-xl" />
                </div>
              </div>
              <div className="flex items-center mt-4 text-sm">
                <div className="flex items-center text-green-600">
                  <FaArrowUp className="mr-1" />
                  <span>0.8%</span>
                </div>
                <span className="ml-2 text-gray-500">dari bulan lalu</span>
              </div>
            </div>
            <div className="h-2 w-full bg-gradient-to-r from-orange-400 to-orange-600"></div>
          </div>
        </div>
        
        {/* Main Content - dengan proporsi 2:1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Main dashboard component - mengambil 2/3 lebar layout */}
          <div className="lg:col-span-2 space-y-6">
            {/* Transaction Chart with Area Chart */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">Transaksi 7 Hari Terakhir</h2>
                  <p className="text-sm text-gray-500 mt-1">Ringkasan nilai transaksi harian</p>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => filterTransactions('weekly')}
                    className="px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50 focus:outline-none"
                  >
                    Mingguan
                  </button>
                  <button 
                    onClick={() => filterTransactions('monthly')}
                    className="px-3 py-1 text-xs font-medium text-white bg-gradient-to-r from-red-500 to-orange-500 rounded-md hover:opacity-90 focus:outline-none"
                  >
                    Bulanan
                  </button>
                </div>
              </div>
            
              <div className="h-[280px] md:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={transactionData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="colorPurchases" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="#6b7280" 
                      fontSize={12} 
                      tickMargin={10} 
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="#6b7280" 
                      fontSize={12} 
                      tickFormatter={(value: number) => formatCurrency(value)} 
                      width={80}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip 
                      formatter={(value: number) => [formatCurrency(value), 'Nilai']} 
                      labelFormatter={(label: string) => `Tanggal: ${label}`}
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px', 
                        border: '1px solid #fee2e2', 
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      stroke="#ef4444"
                      strokeWidth={2}
                      fill="url(#colorSales)"
                      name="Penjualan"
                      activeDot={{ r: 8, fill: '#ef4444', stroke: '#fff', strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="purchases"
                      stroke="#f97316"
                      strokeWidth={2}
                      fill="url(#colorPurchases)"
                      name="Pembelian"
                      activeDot={{ r: 6, fill: '#f97316', stroke: '#fff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
          
              <div className="flex justify-between mt-4 pt-4 border-t border-gray-100 text-sm">
                <div className="text-center cursor-pointer hover:bg-red-50 p-2 rounded-lg transition-colors" onClick={() => navigateToModule('transactions')}>
                  <span className="block text-gray-500">Total Transaksi</span>
                  <span className="font-bold text-gray-800">{metricsData.totalOrders}</span>
                </div>
                <div className="text-center cursor-pointer hover:bg-red-50 p-2 rounded-lg transition-colors" onClick={() => navigateToModule('finance')}>
                  <span className="block text-gray-500">Rata-rata Harian</span>
                  <span className="font-bold text-gray-800">{formatCurrency(12550000)}</span>
                </div>
                <div className="text-center cursor-pointer hover:bg-red-50 p-2 rounded-lg transition-colors" onClick={() => navigateToModule('finance')}>
                  <span className="block text-gray-500">Pertumbuhan</span>
                  <span className="font-bold text-green-600">+23%</span>
                </div>
              </div>
            </div>
            
            {/* Recent Activities with modern design */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">Aktivitas Terbaru</h2>
                  <p className="text-sm text-gray-500 mt-1">Aktivitas sistem terkini</p>
                </div>
                <button 
                  onClick={() => navigateToModule('activities')}
                  className="px-3 py-1.5 text-xs font-medium bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-full hover:shadow-md transition-all duration-300 transform hover:scale-105 focus:outline-none"
                >
                  Lihat Semua
                </button>
              </div>

              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="rounded-xl p-4 hover:shadow-md transition-all duration-300 bg-gradient-to-r from-white to-gray-50 border border-gray-100 hover:border-red-100 hover:bg-red-50/30">
                    <div className="flex items-start gap-3">
                      <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white ${activity.type === 'sale' ? 'bg-gradient-to-br from-red-500 to-orange-500' : 
                                                                       activity.type === 'purchase' ? 'bg-gradient-to-br from-orange-500 to-red-400' : 
                                                                       activity.type === 'return' ? 'bg-gradient-to-br from-red-500 to-red-400' : 
                                                                       'bg-gradient-to-br from-red-400 to-red-600'}`}>
                        {activity.type === 'sale' ? <FaShoppingCart /> : 
                         activity.type === 'purchase' ? <FaBoxOpen /> : 
                         activity.type === 'return' ? <FaCalendarAlt /> : 
                         <FaMoneyBillWave />}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-medium text-gray-900">{activity.title}</h3>
                          {activity.status && (
                            <span className={`ml-2 text-xs px-2 py-1 rounded-full ${activity.status === 'completed' ? 'bg-green-100 text-green-800' :
                              activity.status === 'processing' ? 'bg-blue-100 text-blue-800' : 
                              'bg-yellow-100 text-yellow-800'} font-medium shadow-sm`}>
                              {activity.status === 'completed' ? 'Selesai' : 
                               activity.status === 'processing' ? 'Proses' : 'Menunggu'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <FaCalendarAlt className="h-3 w-3 mr-1 text-red-400" />
                          <span>{activity.time}</span>
                          <span className="mx-1">•</span>
                          <span className="font-medium text-gray-600">{activity.user}</span>
                        </div>
                        {activity.amount && (
                          <div className="mt-2">
                            <div className="bg-gradient-to-r from-red-50 to-orange-50 p-2 rounded-md inline-block border border-red-100">
                              <span className="text-gray-900 font-semibold">{formatCurrency(activity.amount)}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Sidebar column - mengambil 1/3 lebar layout */}
          <div className="lg:col-span-1 space-y-6">
            {/* Distribution Pie Chart */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">Distribusi Kategori</h2>
                  <p className="text-sm text-gray-500 mt-1">Proporsi nilai inventaris</p>
                </div>
                <div 
                  onClick={() => refreshChartData('distribution')}
                  className="p-2 rounded-full hover:bg-gray-100 cursor-pointer transition-all"
                >
                  <FaSyncAlt className="text-gray-400 hover:text-red-500" />
                </div>
              </div>
              
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="#fff"
                      strokeWidth={2}
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${value}%`, 'Persentase']} 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderRadius: '8px', 
                        border: '1px solid #fee2e2', 
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
                      }}
                    />
                    <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="space-y-3">
                  {distributionData.map((item, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div 
                          className="h-2.5 rounded-full" 
                          style={{ width: `${item.value}%`, backgroundColor: item.color }}
                        ></div>
                      </div>
                      <div className="ml-3 w-24 text-right">
                        <div className="text-xs font-medium text-gray-700">{item.name}</div>
                        <div className="text-xs text-gray-500">{item.value}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Invoice Summary */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">Status Invoice</h2>
                  <p className="text-sm text-gray-500 mt-1">Ringkasan tagihan</p>
                </div>
                <div className="flex items-center px-3 py-1.5 rounded-full bg-gradient-to-r from-red-50 to-red-100 text-red-700 border border-red-200">
                  <FaLock className="text-red-500 mr-1.5 text-xs" />
                  {invoiceData.overdueInvoices} jatuh tempo
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-red-50 to-white p-5 rounded-xl border border-red-100 shadow-sm mb-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-semibold text-red-700 uppercase mb-1">BELUM DIBAYAR</p>
                    <p className="text-2xl font-bold text-gray-800">{formatCurrency(invoiceData.totalUnpaid)}</p>
                  </div>
                  <div className="h-16 w-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white shadow-md">
                    <FaFileInvoiceDollar className="text-2xl" />
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-red-100 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Total Invoice</p>
                    <p className="text-lg font-bold text-gray-800">{invoiceData.totalInvoices}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Tanggal Update</p>
                    <p className="text-sm font-medium text-gray-700">{new Date().toLocaleDateString('id-ID')}</p>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={() => navigateToModule('invoice')}
                className="w-full py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
              >
                Lihat Semua Invoice
              </button>
            </div>
            
            {/* Online Staff Card */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <div className="h-2 w-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                Petugas Online
              </h2>
              <div className="space-y-3">
                <div className="flex items-center p-2 hover:bg-gray-50 rounded-md transition-colors border border-gray-100 hover:border-red-100">
                  <div className="relative">
                    <div className="h-10 w-10 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white font-medium">DS</div>
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="font-medium text-gray-800 text-sm">Dr. Sintya</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="font-medium text-red-600">Cabang Pusat</span>
                      <span className="mx-1">•</span>
                      <span>Shift Pagi</span>
                    </div>
                  </div>
                  <div className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-xs font-medium">Apoteker</div>
                </div>
                
                <div className="flex items-center p-2 hover:bg-gray-50 rounded-md transition-colors border border-gray-100 hover:border-red-100">
                  <div className="relative">
                    <div className="h-10 w-10 bg-gradient-to-r from-red-400 to-orange-500 rounded-full flex items-center justify-center text-white font-medium">RA</div>
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="font-medium text-gray-800 text-sm">Ratna Ayu</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="font-medium text-red-600">Cabang Utara</span>
                      <span className="mx-1">•</span>
                      <span>Shift Siang</span>
                    </div>
                  </div>
                  <div className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-xs font-medium">Kasir</div>
                </div>
                
                <div className="flex items-center p-2 hover:bg-gray-50 rounded-md transition-colors border border-gray-100 hover:border-red-100">
                  <div className="relative">
                    <div className="h-10 w-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-medium">BD</div>
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="font-medium text-gray-800 text-sm">Budi Darmawan</p>
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="font-medium text-red-600">Cabang Timur</span>
                      <span className="mx-1">•</span>
                      <span>Shift Malam</span>
                    </div>
                  </div>
                  <div className="bg-red-50 text-red-700 px-2 py-0.5 rounded text-xs font-medium">Admin</div>
                </div>
              </div>
              
              <div className="mt-4 pt-3 border-t border-gray-100">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Total Petugas Online:</span>
                  <span className="font-medium text-gray-800">3 dari 12</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </FarmanesiaDashboardLayout>
    </>
  );
};

export default Dashboard;
