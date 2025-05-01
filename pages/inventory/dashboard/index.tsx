import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import {
  ArchiveBoxIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  DocumentTextIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';

// Data untuk simulasi dashbord
const mockTopDrugsData = [
  { name: 'Paracetamol 500mg', count: 120, value: 600000 },
  { name: 'Amoxicillin 500mg', count: 85, value: 1275000 },
  { name: 'Omeprazole 20mg', count: 65, value: 1300000 },
  { name: 'Cetirizine 10mg', count: 45, value: 360000 },
  { name: 'Metformin 500mg', count: 40, value: 560000 }
];

const mockStockAlerts = [
  { id: 'DRUG001', name: 'Paracetamol 500mg', currentStock: 15, minStock: 20, status: 'LOW' },
  { id: 'DRUG003', name: 'Omeprazole 20mg', currentStock: 5, minStock: 15, status: 'CRITICAL' },
  { id: 'DRUG007', name: 'Ibuprofen 400mg', currentStock: 8, minStock: 15, status: 'LOW' },
  { id: 'DRUG010', name: 'Ambroxol 30mg', currentStock: 3, minStock: 10, status: 'CRITICAL' }
];

const mockMonthlyUsage = [
  { month: 'Jan', prescriptions: 45, items: 120 },
  { month: 'Feb', prescriptions: 52, items: 156 },
  { month: 'Mar', prescriptions: 48, items: 130 },
  { month: 'Apr', prescriptions: 70, items: 210 },
  { month: 'May', prescriptions: 65, items: 195 }
];

const mockCategoryDistribution = [
  { name: 'Analgesik', value: 30 },
  { name: 'Antibiotik', value: 25 },
  { name: 'Antihipertensi', value: 15 },
  { name: 'Antidiabetes', value: 10 },
  { name: 'Vitamin', value: 10 },
  { name: 'Lainnya', value: 10 }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#FF6B6B'];

export default function InventoryDashboard() {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Fetch dashboard data
  useEffect(() => {
    async function fetchDashboardData() {
      if (!session) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // Endpoint untuk dashbord inventory
        const response = await fetch('/api/inventory/analytics/dashboard');
        
        if (!response.ok) {
          throw new Error(`Error fetching dashboard data: ${response.status}`);
        }
        
        const data = await response.json();
        setDashboardData(data);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError('Gagal memuat data dashboard. Menggunakan data simulasi.');
        
        // Fallback ke data mock jika terjadi error
        setDashboardData({
          stockSummary: {
            totalItems: 42,
            totalValue: 25600000,
            lowStock: 6,
            criticalStock: 2
          },
          topDrugs: mockTopDrugsData,
          stockAlerts: mockStockAlerts,
          monthlyUsage: mockMonthlyUsage,
          categoryDistribution: mockCategoryDistribution,
          isLive: false
        });
      } finally {
        setLoading(false);
      }
    }
    
    fetchDashboardData();
  }, [session]);
  
  // Filter stock alerts berdasarkan pencarian
  const filteredStockAlerts = dashboardData?.stockAlerts?.filter((alert: any) => 
    alert.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];
  
  // Cek apakah loading
  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }
  
  // Cek jika tidak terautentikasi
  if (status === 'unauthenticated') {
    router.push('/auth/signin');
    return null;
  }
  
  // Cek jika role tidak memiliki akses
  const allowedRoles = ['ADMIN', 'PHARMACIST', 'INVENTORY_MANAGER'];
  if (!allowedRoles.includes(session?.user?.role as string)) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
            <div className="text-center">
              <ExclamationTriangleIcon className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">Akses Terbatas</h3>
              <p className="mt-2 text-sm text-gray-500">
                Anda tidak memiliki izin untuk mengakses halaman ini.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                  onClick={() => router.push('/')}
                >
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <Head>
        <title>Dashboard Inventori Obat | FARMANESIA-EVO</title>
      </Head>
      
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard Inventori Obat</h1>
          
          {dashboardData?.isLive === false && (
            <div className="mt-2 text-sm text-gray-500 italic">
              Menampilkan data simulasi. Koneksi ke database tidak tersedia.
            </div>
          )}
          
          {error && (
            <div className="mt-4">
              <ErrorDisplay message={error} />
            </div>
          )}
          
          {/* Summary Cards */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ArchiveBoxIcon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Item Obat
                      </dt>
                      <dd>
                        <div className="text-lg font-medium text-gray-900">
                          {dashboardData?.stockSummary?.totalItems || 0}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <DocumentTextIcon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Nilai Inventori
                      </dt>
                      <dd>
                        <div className="text-lg font-medium text-gray-900">
                          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(dashboardData?.stockSummary?.totalValue || 0)}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ArrowTrendingDownIcon className="h-6 w-6 text-yellow-400" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Stok Rendah
                      </dt>
                      <dd>
                        <div className="text-lg font-medium text-gray-900">
                          {dashboardData?.stockSummary?.lowStock || 0} item
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ExclamationTriangleIcon className="h-6 w-6 text-red-400" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Stok Kritis
                      </dt>
                      <dd>
                        <div className="text-lg font-medium text-gray-900">
                          {dashboardData?.stockSummary?.criticalStock || 0} item
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Charts Row */}
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Monthly Usage Chart */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Penggunaan Obat Bulanan
                </h3>
                <div className="mt-2 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={dashboardData?.monthlyUsage || []}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="prescriptions"
                        name="Jumlah Resep"
                        stroke="#8884d8"
                        activeDot={{ r: 8 }}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="items"
                        name="Total Item Obat"
                        stroke="#82ca9d"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            
            {/* Category Distribution Chart */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Distribusi Kategori Obat
                </h3>
                <div className="mt-2 h-64 flex justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dashboardData?.categoryDistribution || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {(dashboardData?.categoryDistribution || []).map((_: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}%`, 'Persentase']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
          
          {/* Top Drugs Chart */}
          <div className="mt-8 bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                5 Obat Teratas Berdasarkan Penggunaan
              </h3>
              <div className="mt-2 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dashboardData?.topDrugs || []}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Jumlah Digunakan" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          
          {/* Stock Alerts */}
          <div className="mt-8 bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex justify-between items-center">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Peringatan Stok
                </h3>
                
                <div className="w-64">
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                    </div>
                    <input
                      type="text"
                      className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                      placeholder="Cari obat..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-4 border-t border-gray-200 pt-4">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                          Nama Obat
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Stok Saat Ini
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Stok Minimal
                        </th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Status
                        </th>
                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                          <span className="sr-only">Aksi</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {filteredStockAlerts.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-4 pl-4 pr-3 text-sm text-center text-gray-500">
                            Tidak ada peringatan stok yang ditemukan.
                          </td>
                        </tr>
                      ) : (
                        filteredStockAlerts.map((alert: any) => (
                          <tr key={alert.id}>
                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                              {alert.name}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                              {alert.currentStock}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                              {alert.minStock}
                            </td>
                            <td className="whitespace-nowrap px-3 py-4 text-sm">
                              <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                                alert.status === 'CRITICAL' 
                                  ? 'bg-red-100 text-red-800' 
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {alert.status === 'CRITICAL' ? 'Kritis' : 'Rendah'}
                              </span>
                            </td>
                            <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                              <button
                                type="button"
                                onClick={() => router.push(`/inventory/drugs/${alert.id}`)}
                                className="text-orange-600 hover:text-orange-900"
                              >
                                Detail
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => router.push('/inventory/stock-alerts')}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-orange-600 bg-orange-100 hover:bg-orange-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                >
                  Lihat Semua Peringatan
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
