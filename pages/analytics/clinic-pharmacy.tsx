import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { format, subDays, subMonths } from 'date-fns';
import { id } from 'date-fns/locale';
import {
  ExclamationTriangleIcon,
  ArrowTrendingUpIcon,
  UserGroupIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  BeakerIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorDisplay from '@/components/ErrorDisplay';

// Konstanta untuk warna chart
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#FF6B6B'];

// Filter periode waktu
const timeFilters = [
  { label: 'Hari Ini', value: 'today' },
  { label: '7 Hari Terakhir', value: '7days' },
  { label: '30 Hari Terakhir', value: '30days' },
  { label: 'Bulan Ini', value: 'thisMonth' },
  { label: '3 Bulan Terakhir', value: '3months' }
];

// Mock data untuk simulasi
const mockSummaryData = {
  totalPatients: 342,
  totalPrescriptions: 287,
  totalRevenue: 35750000,
  avgPrescriptionValue: 124600,
  conversionRate: 83.9, // Persentase rekam medis yang menghasilkan resep
  avgProcessingTime: 17, // Menit
};

const mockTimelineData = [
  { date: subDays(new Date(), 6).toISOString(), medicalRecords: 15, prescriptions: 12, invoices: 12 },
  { date: subDays(new Date(), 5).toISOString(), medicalRecords: 18, prescriptions: 15, invoices: 14 },
  { date: subDays(new Date(), 4).toISOString(), medicalRecords: 12, prescriptions: 10, invoices: 10 },
  { date: subDays(new Date(), 3).toISOString(), medicalRecords: 21, prescriptions: 19, invoices: 18 },
  { date: subDays(new Date(), 2).toISOString(), medicalRecords: 16, prescriptions: 14, invoices: 14 },
  { date: subDays(new Date(), 1).toISOString(), medicalRecords: 19, prescriptions: 15, invoices: 15 },
  { date: new Date().toISOString(), medicalRecords: 11, prescriptions: 9, invoices: 8 }
];

const mockDiagnosisData = [
  { name: 'ISPA', count: 42, percentage: 14.6 },
  { name: 'Hipertensi', count: 38, percentage: 13.2 },
  { name: 'Diabetes', count: 31, percentage: 10.8 },
  { name: 'Gastritis', count: 27, percentage: 9.4 },
  { name: 'Dermatitis', count: 23, percentage: 8.0 },
  { name: 'Lainnya', count: 126, percentage: 44.0 }
];

const mockRevenueCategoryData = [
  { name: 'Antibiotik', value: 42 },
  { name: 'Analgesik', value: 18 },
  { name: 'Antihipertensi', value: 15 },
  { name: 'Antidiabetes', value: 10 },
  { name: 'Suplemen', value: 8 },
  { name: 'Lainnya', value: 7 }
];

const mockMonthlyTrendData = [
  { month: 'Jan', medicalRecords: 95, prescriptions: 78 },
  { month: 'Feb', medicalRecords: 102, prescriptions: 87 },
  { month: 'Mar', medicalRecords: 118, prescriptions: 96 },
  { month: 'Apr', medicalRecords: 125, prescriptions: 107 },
  { month: 'Mei', medicalRecords: 132, prescriptions: 112 }
];

const mockPrescriptionStatusData = [
  { name: 'Selesai', value: 240 },
  { name: 'Dalam Proses', value: 35 },
  { name: 'Dibatalkan', value: 12 }
];

export default function ClinicPharmacyAnalytics() {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [timeFilter, setTimeFilter] = useState('7days');
  const [refreshing, setRefreshing] = useState(false);
  
  // Fetch data analitik
  useEffect(() => {
    async function fetchAnalyticsData() {
      if (!session) return;
      
      try {
        setLoading(true);
        setError(null);
        
        // Endpoint untuk analitik klinik-farmasi
        const response = await fetch(`/api/analytics/clinic-pharmacy?period=${timeFilter}`);
        
        if (!response.ok) {
          throw new Error(`Error fetching analytics data: ${response.status}`);
        }
        
        const data = await response.json();
        setAnalyticsData(data);
      } catch (err) {
        console.error('Failed to fetch analytics data:', err);
        setError('Gagal memuat data analitik. Menggunakan data simulasi.');
        
        // Fallback ke data mock jika terjadi error
        setAnalyticsData({
          summaryData: mockSummaryData,
          timelineData: mockTimelineData,
          diagnosisData: mockDiagnosisData,
          revenueCategoryData: mockRevenueCategoryData,
          monthlyTrendData: mockMonthlyTrendData,
          prescriptionStatusData: mockPrescriptionStatusData,
          isLive: false
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    }
    
    fetchAnalyticsData();
  }, [session, timeFilter, refreshing]);
  
  // Handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
  };
  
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
  const allowedRoles = ['ADMIN', 'MANAGER', 'DOCTOR', 'PHARMACIST'];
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
  
  // Format data timeline untuk chart
  const formattedTimelineData = analyticsData?.timelineData.map((item: any) => ({
    ...item,
    date: format(new Date(item.date), 'dd MMM', { locale: id })
  }));
  
  return (
    <>
      <Head>
        <title>Analitik Integrasi Klinik & Farmasi | FARMANESIA-EVO</title>
      </Head>
      
      <div className="py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Analitik Integrasi Klinik & Farmasi</h1>
              {analyticsData?.isLive === false && (
                <div className="mt-1 text-sm text-gray-500 italic">
                  Menampilkan data simulasi. Koneksi ke database tidak tersedia.
                </div>
              )}
            </div>
            
            <div className="flex space-x-4">
              {/* Filter Periode */}
              <div className="relative">
                <div className="inline-flex shadow-sm rounded-md">
                  <div className="relative z-0 inline-flex shadow-sm rounded-md divide-x divide-gray-200">
                    <div className="relative inline-flex items-center bg-white py-2 pl-3 pr-4 border border-gray-300 rounded-l-md shadow-sm text-sm font-medium text-gray-900">
                      <AdjustmentsHorizontalIcon className="h-5 w-5 text-gray-400 mr-2" aria-hidden="true" />
                      <span>Periode:</span>
                    </div>
                    <div className="relative inline-flex items-center bg-white py-2 pl-3 pr-4 border border-gray-300 rounded-r-md shadow-sm text-sm font-medium text-gray-500">
                      <select
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md"
                        value={timeFilter}
                        onChange={(e) => setTimeFilter(e.target.value)}
                      >
                        {timeFilters.map((filter) => (
                          <option key={filter.value} value={filter.value}>
                            {filter.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Refresh Button */}
              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                <ArrowPathIcon className={`-ml-1 mr-2 h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>
          
          {error && (
            <div className="mt-4">
              <ErrorDisplay message={error} />
            </div>
          )}
          
          {/* Summary Cards */}
          {analyticsData && (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <UserGroupIcon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Total Pasien
                        </dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">
                            {analyticsData.summaryData.totalPatients}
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
                          Total Resep
                        </dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">
                            {analyticsData.summaryData.totalPrescriptions}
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
                      <CurrencyDollarIcon className="h-6 w-6 text-gray-400" aria-hidden="true" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Total Pendapatan
                        </dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900" suppressHydrationWarning>
                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(analyticsData.summaryData.totalRevenue)}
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
                      <ArrowTrendingUpIcon className="h-6 w-6 text-green-400" aria-hidden="true" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Rata-rata Nilai Resep
                        </dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900" suppressHydrationWarning>
                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(analyticsData.summaryData.avgPrescriptionValue)}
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
                      <CalendarIcon className="h-6 w-6 text-blue-400" aria-hidden="true" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Konversi Rekam Medis ke Resep
                        </dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">
                            {analyticsData.summaryData.conversionRate}%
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
                      <BeakerIcon className="h-6 w-6 text-orange-400" aria-hidden="true" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">
                          Rata-rata Waktu Peracikan
                        </dt>
                        <dd>
                          <div className="text-lg font-medium text-gray-900">
                            {analyticsData.summaryData.avgProcessingTime} menit
                          </div>
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Main Charts */}
          {analyticsData && (
            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Timeline Chart */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Aktivitas Harian
                  </h3>
                  <div className="mt-2 h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={formattedTimelineData}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="medicalRecords" name="Rekam Medis" stroke="#8884d8" activeDot={{ r: 8 }} />
                        <Line type="monotone" dataKey="prescriptions" name="Resep" stroke="#82ca9d" activeDot={{ r: 8 }} />
                        <Line type="monotone" dataKey="invoices" name="Invoice" stroke="#ff7300" activeDot={{ r: 8 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              
              {/* Diagnosis Distribution */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Distribusi Diagnosis
                  </h3>
                  <div className="mt-2 h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analyticsData.diagnosisData}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" />
                        <Tooltip formatter={(value, name) => [`${value} pasien`, 'Jumlah']} />
                        <Legend />
                        <Bar dataKey="count" name="Jumlah Pasien" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              
              {/* Revenue by Drug Category */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Pendapatan Berdasarkan Kategori Obat
                  </h3>
                  <div className="mt-2 h-80 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analyticsData.revenueCategoryData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={110}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {analyticsData.revenueCategoryData.map((_: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value}%`, 'Persentase Pendapatan']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              
              {/* Monthly Trend */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Tren Bulanan
                  </h3>
                  <div className="mt-2 h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={analyticsData.monthlyTrendData}
                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="medicalRecords" name="Rekam Medis" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                        <Area type="monotone" dataKey="prescriptions" name="Resep" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Additional Charts */}
          {analyticsData && (
            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Prescription Status Distribution */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Distribusi Status Resep
                  </h3>
                  <div className="mt-2 h-64 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analyticsData.prescriptionStatusData}
                          cx="50%"
                          cy="50%"
                          labelLine={true}
                          label={({ name, value }) => `${name}: ${value}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          <Cell fill="#4ade80" /> {/* Selesai - Hijau */}
                          <Cell fill="#facc15" /> {/* Dalam Proses - Kuning */}
                          <Cell fill="#f87171" /> {/* Dibatalkan - Merah */}
                        </Pie>
                        <Tooltip formatter={(value, name) => [`${value} resep`, name]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              
              {/* Summary Table */}
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Ringkasan Integrasi
                  </h3>
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <dl>
                      <div className="bg-gray-50 px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Total rekam medis</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          {analyticsData.summaryData.totalPatients} rekam medis
                        </dd>
                      </div>
                      <div className="bg-white px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Rekam medis dengan resep</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          {analyticsData.summaryData.totalPrescriptions} rekam medis ({analyticsData.summaryData.conversionRate}%)
                        </dd>
                      </div>
                      <div className="bg-gray-50 px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Resep selesai diracik</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          {analyticsData.prescriptionStatusData[0].value} resep
                        </dd>
                      </div>
                      <div className="bg-white px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Resep dalam proses</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          {analyticsData.prescriptionStatusData[1].value} resep
                        </dd>
                      </div>
                      <div className="bg-gray-50 px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Resep dibatalkan</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          {analyticsData.prescriptionStatusData[2].value} resep
                        </dd>
                      </div>
                      <div className="bg-white px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Total pendapatan</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2" suppressHydrationWarning>
                          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(analyticsData.summaryData.totalRevenue)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
