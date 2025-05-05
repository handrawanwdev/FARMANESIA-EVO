import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import AdminLayout from '../../../components/layouts/AdminLayout';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  FaStore,
  FaChartBar,
  FaExclamationTriangle,
  FaArrowLeft,
  FaDownload,
  FaFilter,
  FaCalendarAlt,
  FaPuzzlePiece,
  FaCheckCircle,
  FaExternalLinkAlt
} from 'react-icons/fa';
import {
  MdInventory,
  MdLocalPharmacy,
  MdAttachMoney,
  MdShoppingCart,
  MdSettings,
  MdAnalytics,
  MdPerson
} from 'react-icons/md';

// Dynamic import for client-only components
const ClientOnlyChart = dynamic(
  () => import('../../../components/charts/ClientOnlyChart'),
  { ssr: false }
);

// Define types
interface ModuleAnalytics {
  id: string;
  name: string;
  activePartners: number;
  avgUsageHours: number;
  usageTrend: number[];
  errorRate: number;
  popularFeatures: {
    name: string;
    usage: number;
  }[];
}

interface ModuleUsageData {
  date: string;
  inventory: number;
  pos: number;
  finance: number;
  purchasing: number;
  analytics: number;
}

// Module Analytics Page
export default function ModuleAnalytics() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const [errorMessage, setErrorMessage] = useState('');
  const [moduleAnalytics, setModuleAnalytics] = useState<ModuleAnalytics[]>([]);
  const [usageData, setUsageData] = useState<ModuleUsageData[]>([]);

  // Check user session
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch analytics data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // In a real implementation, this would be an API call
        // const response = await fetch(`/api/partner-admin/module-analytics?timeRange=${timeRange}`);
        // const data = await response.json();
        
        // For demo, using mock data
        const mockAnalytics: ModuleAnalytics[] = [
          {
            id: 'inventory',
            name: 'Manajemen Inventaris',
            activePartners: 85,
            avgUsageHours: 4.2,
            usageTrend: [65, 68, 72, 75, 79, 82, 85],
            errorRate: 1.2,
            popularFeatures: [
              { name: 'Stok Opname', usage: 92 },
              { name: 'Penerimaan Barang', usage: 88 },
              { name: 'Penyesuaian Stok', usage: 76 },
              { name: 'Laporan Kadaluarsa', usage: 72 }
            ]
          },
          {
            id: 'pos',
            name: 'Kasir / Point of Sale',
            activePartners: 85,
            avgUsageHours: 8.7,
            usageTrend: [70, 74, 76, 79, 82, 84, 85],
            errorRate: 0.8,
            popularFeatures: [
              { name: 'Transaksi Penjualan', usage: 98 },
              { name: 'Pencarian Produk', usage: 94 },
              { name: 'Histori Transaksi', usage: 82 },
              { name: 'Pembayaran Digital', usage: 65 }
            ]
          },
          {
            id: 'finance',
            name: 'Keuangan',
            activePartners: 52,
            avgUsageHours: 3.4,
            usageTrend: [30, 35, 39, 42, 45, 49, 52],
            errorRate: 1.5,
            popularFeatures: [
              { name: 'Laporan Laba Rugi', usage: 95 },
              { name: 'Pencatatan Pengeluaran', usage: 88 },
              { name: 'Rekonsiliasi', usage: 72 },
              { name: 'Laporan Pajak', usage: 64 }
            ]
          },
          {
            id: 'purchasing',
            name: 'Pembelian & Procurement',
            activePartners: 52,
            avgUsageHours: 2.8,
            usageTrend: [28, 32, 36, 40, 45, 49, 52],
            errorRate: 1.9,
            popularFeatures: [
              { name: 'Pembuatan PO', usage: 96 },
              { name: 'Manajemen Supplier', usage: 88 },
              { name: 'Perbandingan Harga', usage: 75 },
              { name: 'Laporan Pembelian', usage: 70 }
            ]
          },
          {
            id: 'analytics',
            name: 'Analytics & Reporting',
            activePartners: 45,
            avgUsageHours: 1.6,
            usageTrend: [20, 24, 29, 33, 38, 42, 45],
            errorRate: 0.6,
            popularFeatures: [
              { name: 'Dashboard Bisnis', usage: 94 },
              { name: 'Analisis Penjualan', usage: 90 },
              { name: 'Laporan Performa', usage: 85 },
              { name: 'Tren Produk', usage: 78 }
            ]
          }
        ];
        
        const mockUsageData: ModuleUsageData[] = [
          { date: '2025-04-01', inventory: 72, pos: 75, finance: 38, purchasing: 36, analytics: 29 },
          { date: '2025-04-08', inventory: 74, pos: 77, finance: 40, purchasing: 38, analytics: 31 },
          { date: '2025-04-15', inventory: 76, pos: 78, finance: 42, purchasing: 41, analytics: 34 },
          { date: '2025-04-22', inventory: 79, pos: 80, finance: 44, purchasing: 43, analytics: 36 },
          { date: '2025-04-29', inventory: 81, pos: 82, finance: 47, purchasing: 46, analytics: 39 },
          { date: '2025-05-06', inventory: 85, pos: 85, finance: 52, purchasing: 52, analytics: 45 }
        ];
        
        setModuleAnalytics(mockAnalytics);
        setUsageData(mockUsageData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching analytics:', error);
        setErrorMessage('Gagal memuat data analitik. Silakan coba lagi.');
        setLoading(false);
      }
    };
    
    fetchData();
  }, [timeRange]);

  // Helper function to get proper icon for module
  const getModuleIcon = (moduleId: string) => {
    switch (moduleId) {
      case 'inventory':
        return <MdInventory className="text-red-500" />;
      case 'pos':
        return <MdShoppingCart className="text-red-500" />;
      case 'finance':
        return <MdAttachMoney className="text-red-500" />;
      case 'purchasing':
        return <FaStore className="text-red-500" />;
      case 'analytics':
        return <MdAnalytics className="text-red-500" />;
      default:
        return <FaPuzzlePiece className="text-red-500" />;
    }
  };
  
  // Handle time range change
  const handleTimeRangeChange = (range: string) => {
    setTimeRange(range);
  };
  
  // Prepare chart options for module usage
  const usageChartOptions = {
    chart: {
      type: 'line',
      toolbar: {
        show: false
      },
      fontFamily: 'Inter, sans-serif'
    },
    colors: ['#EF4444', '#F97316', '#8B5CF6', '#0EA5E9', '#10B981'],
    stroke: {
      width: 3,
      curve: 'smooth'
    },
    xaxis: {
      categories: usageData.map(d => {
        const date = new Date(d.date);
        return `${date.getDate()}/${date.getMonth() + 1}`;
      }),
      labels: {
        style: {
          colors: '#64748b'
        }
      }
    },
    yaxis: {
      title: {
        text: 'Partner Aktif'
      },
      labels: {
        style: {
          colors: '#64748b'
        }
      }
    },
    legend: {
      position: 'top'
    },
    grid: {
      borderColor: '#e2e8f0',
      strokeDashArray: 4
    },
    tooltip: {
      y: {
        formatter: (val: number) => {
          return `${val} partner`;
        }
      }
    }
  };
  
  // Prepare chart series for module usage
  const usageChartSeries = [
    {
      name: 'Inventaris',
      data: usageData.map(d => d.inventory)
    },
    {
      name: 'Kasir',
      data: usageData.map(d => d.pos)
    },
    {
      name: 'Keuangan',
      data: usageData.map(d => d.finance)
    },
    {
      name: 'Pembelian',
      data: usageData.map(d => d.purchasing)
    },
    {
      name: 'Analitik',
      data: usageData.map(d => d.analytics)
    }
  ];
  
  // Option for bar chart
  const getFeatureBarOptions = (moduleId: string) => {
    return {
      chart: {
        type: 'bar',
        toolbar: {
          show: false
        },
        fontFamily: 'Inter, sans-serif'
      },
      plotOptions: {
        bar: {
          horizontal: true,
          borderRadius: 4,
          distributed: true,
          dataLabels: {
            position: 'top'
          }
        }
      },
      colors: ['#EF4444', '#F97316', '#8B5CF6', '#0EA5E9'],
      dataLabels: {
        enabled: true,
        formatter: (val: number) => {
          return `${val}%`;
        },
        style: {
          fontSize: '12px',
          colors: ['#fff']
        }
      },
      xaxis: {
        categories: moduleAnalytics.find(m => m.id === moduleId)?.popularFeatures.map(f => f.name) || [],
        labels: {
          style: {
            colors: '#64748b',
            fontSize: '12px'
          }
        }
      },
      yaxis: {
        labels: {
          style: {
            colors: '#64748b'
          }
        }
      },
      grid: {
        borderColor: '#e2e8f0',
        strokeDashArray: 4
      },
      tooltip: {
        y: {
          formatter: (val: number) => {
            return `${val}% penggunaan`;
          }
        }
      }
    };
  };
  
  // Series for bar chart
  const getFeatureBarSeries = (moduleId: string) => {
    return [{
      name: 'Penggunaan',
      data: moduleAnalytics.find(m => m.id === moduleId)?.popularFeatures.map(f => f.usage) || []
    }];
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <Link
              href="/partner-admin/modules"
              className="mr-4 p-2 hover:bg-gray-100 rounded-full"
            >
              <FaArrowLeft className="text-gray-500" />
            </Link>
            <h1 className="text-2xl font-bold">Analitik Penggunaan Modul</h1>
          </div>
          <div className="flex space-x-2">
            <div className="relative">
              <select
                className="appearance-none pl-10 pr-4 py-2 border border-gray-300 rounded-md bg-white shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                value={timeRange}
                onChange={(e) => handleTimeRangeChange(e.target.value)}
              >
                <option value="7d">7 Hari Terakhir</option>
                <option value="30d">30 Hari Terakhir</option>
                <option value="90d">90 Hari Terakhir</option>
                <option value="all">Semua Waktu</option>
              </select>
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaCalendarAlt className="text-gray-400" />
              </div>
            </div>
            <button className="flex items-center px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md hover:from-red-700 hover:to-orange-600">
              <FaDownload className="mr-2" />
              Export Data
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-800 flex items-center">
            <FaExclamationTriangle className="mr-2" /> {errorMessage}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
          </div>
        ) : (
          <>
            {/* Overview Chart */}
            <div className="bg-white rounded-lg shadow-sm border border-red-100 p-6">
              <h2 className="text-lg font-semibold flex items-center mb-6">
                <FaChartBar className="text-red-500 mr-2" />
                Tren Penggunaan Modul
              </h2>
              <div className="h-80">
                <ClientOnlyChart
                  options={usageChartOptions}
                  series={usageChartSeries}
                  type="line"
                  height={320}
                />
              </div>
            </div>

            {/* Module Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {moduleAnalytics.map((module) => (
                <div 
                  key={module.id}
                  className="bg-white rounded-lg shadow-sm border border-red-100 p-6"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center">
                      <div className="rounded-full p-3 bg-red-50 mr-4">
                        {getModuleIcon(module.id)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">{module.name}</h3>
                        <p className="text-sm text-gray-500">{module.activePartners} partner aktif</p>
                      </div>
                    </div>
                    <Link
                      href={`/partner-admin/modules/config?id=${module.id}`}
                      className="text-red-600 text-sm hover:underline flex items-center"
                    >
                      Konfigurasi <FaExternalLinkAlt className="ml-1" size={12} />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-gray-50 rounded-md p-4">
                      <p className="text-sm text-gray-500 mb-1">Rata-rata Penggunaan</p>
                      <p className="text-xl font-semibold">{module.avgUsageHours} jam/hari</p>
                    </div>
                    <div className="bg-gray-50 rounded-md p-4">
                      <p className="text-sm text-gray-500 mb-1">Pertumbuhan</p>
                      <p className={`text-xl font-semibold ${module.usageTrend[6] > module.usageTrend[0] ? 'text-green-600' : 'text-red-600'}`}>
                        {Math.round(((module.usageTrend[6] - module.usageTrend[0]) / module.usageTrend[0]) * 100)}%
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-md p-4">
                      <p className="text-sm text-gray-500 mb-1">Error Rate</p>
                      <p className={`text-xl font-semibold ${module.errorRate < 1 ? 'text-green-600' : module.errorRate < 2 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {module.errorRate}%
                      </p>
                    </div>
                  </div>

                  <h4 className="font-medium text-gray-700 mb-4">Fitur Populer</h4>
                  <div className="h-56">
                    <ClientOnlyChart
                      options={getFeatureBarOptions(module.id)}
                      series={getFeatureBarSeries(module.id)}
                      type="bar"
                      height={224}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
