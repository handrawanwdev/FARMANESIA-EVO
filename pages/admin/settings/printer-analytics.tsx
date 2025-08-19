import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { toast } from 'react-hot-toast';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

import AdminLayout from '@/components/layouts/AdminLayout';
import { printerAnalytics } from '@/services/pos/printer-analytics-service';

// Color palette for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
const ERROR_COLORS = {
  connection_error: '#FF6B6B',
  timeout_error: '#FFD166',
  paper_out: '#06D6A0',
  printer_offline: '#118AB2',
  command_error: '#073B4C',
  permission_denied: '#7209B7',
  unknown_error: '#9D9D9D',
};

// Date formatter
const formatDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleDateString();
};

interface PrinterAnalyticsData {
  summary: {
    totalPrints: number;
    successfulPrints: number;
    failedPrints: number;
    successRate: number;
    avgPrintDuration: number;
  };
  printerUsage: Array<{ printerId: string; name: string; count: number }>;
  errorBreakdown: Array<{ type: string; count: number }>;
  dailyActivity: Array<{ date: string; count: number }>;
  recentEvents: Array<{
    id: string;
    timestamp: number;
    eventType: string;
    printerName?: string;
    documentType?: string;
  }>;
}

const PrinterAnalytics: NextPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'year'>('week');
  const [analyticsData, setAnalyticsData] = useState<PrinterAnalyticsData | null>(null);
  const [selectedPrinter, setSelectedPrinter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [localStats, setLocalStats] = useState<any>(null);

  // Protect this route - admin only
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (session && session.user && !session.user.isAdmin) {
      router.push('/dashboard');
      toast.error('Anda tidak memiliki akses ke halaman ini');
    }
  }, [status, session, router]);

  // Get local stats from printer analytics service
  useEffect(() => {
    try {
      const stats = printerAnalytics.getLocalAnalyticsSummary();
      setLocalStats(stats);
    } catch (error) {
      console.error('Error fetching local analytics:', error);
    }
  }, []);

  // Fetch analytics data from API
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        
        // Calculate date range
        const endDate = new Date();
        const startDate = new Date();
        
        if (dateRange === 'week') {
          startDate.setDate(startDate.getDate() - 7);
        } else if (dateRange === 'month') {
          startDate.setMonth(startDate.getMonth() - 1);
        } else {
          startDate.setFullYear(startDate.getFullYear() - 1);
        }
        
        // Build query params
        const params = new URLSearchParams({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        });
        
        if (selectedPrinter !== 'all') {
          params.append('printer', selectedPrinter);
        }
        
        // Fetch data from API
        const response = await fetch(`/api/analytics/printer-usage?${params.toString()}`);
        
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }
        
        const result = await response.json();
        setAnalyticsData(result.data);
      } catch (error) {
        console.error('Error fetching printer analytics:', error);
        toast.error('Gagal memuat data analitik printer');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchAnalytics();
  }, [dateRange, selectedPrinter]);
  
  // Format printer usage for chart
  const formatPrinterUsageData = () => {
    return analyticsData?.printerUsage || [];
  };
  
  // Format error breakdown for chart
  const formatErrorData = () => {
    return analyticsData?.errorBreakdown || [];
  };
  
  // Format daily activity for chart
  const formatDailyActivityData = () => {
    return analyticsData?.dailyActivity || [];
  };
  
  // Helper for calculating local success rate percentage
  const getLocalSuccessRate = () => {
    if (!localStats) return '0%';
    return `${Math.round(localStats.successRate * 100)}%`;
  };

  if (status === 'loading' || isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-16 h-16 border-t-4 border-b-4 border-blue-500 rounded-full animate-spin mx-auto"></div>
            <p className="mt-4">Memuat data analitik printer...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Head>
        <title>Analitik Printer Termal | Admin</title>
      </Head>
      
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Analitik Printer Termal</h1>

        {/* Filter controls */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center">
            <label htmlFor="date-range" className="mr-2">Rentang Waktu:</label>
            <select 
              id="date-range" 
              className="border rounded p-2"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
            >
              <option value="week">7 Hari Terakhir</option>
              <option value="month">30 Hari Terakhir</option>
              <option value="year">1 Tahun Terakhir</option>
            </select>
          </div>
          
          <div className="flex items-center">
            <label htmlFor="printer-select" className="mr-2">Printer:</label>
            <select 
              id="printer-select" 
              className="border rounded p-2"
              value={selectedPrinter}
              onChange={(e) => setSelectedPrinter(e.target.value)}
            >
              <option value="all">Semua Printer</option>
              {analyticsData?.printerUsage.map((printer) => (
                <option key={printer.printerId} value={printer.printerId}>
                  {printer.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-600">Total Cetak</h3>
            <p className="text-3xl font-bold">{analyticsData?.summary.totalPrints || 0}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-600">Tingkat Sukses</h3>
            <p className="text-3xl font-bold text-green-600">
              {analyticsData ? `${Math.round(analyticsData.summary.successRate * 100)}%` : '0%'}
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-600">Gagal Cetak</h3>
            <p className="text-3xl font-bold text-red-600">{analyticsData?.summary.failedPrints || 0}</p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-gray-600">Rata-rata Durasi</h3>
            <p className="text-3xl font-bold">
              {analyticsData ? `${(analyticsData.summary.avgPrintDuration / 1000).toFixed(1)}s` : '0s'}
            </p>
          </div>
        </div>
        
        {/* Local device stats */}
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">Statistik Perangkat Lokal</h2>
          
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-3">
                <h3 className="text-md font-semibold text-gray-600">Cetak Lokal</h3>
                <p className="text-2xl font-bold">{localStats?.totalPrintAttempts || 0}</p>
              </div>
              
              <div className="p-3">
                <h3 className="text-md font-semibold text-gray-600">Tingkat Sukses</h3>
                <p className="text-2xl font-bold text-green-600">{getLocalSuccessRate()}</p>
              </div>
              
              <div className="p-3">
                <h3 className="text-md font-semibold text-gray-600">Printer Terakhir</h3>
                <p className="text-md font-medium text-gray-800">
                  {Object.keys(localStats?.printerUsage || {}).length > 0 
                    ? Object.keys(localStats?.printerUsage || {})[0]
                    : 'Tidak ada data'}
                </p>
              </div>
              
              <div className="p-3">
                <button
                  onClick={() => {
                    printerAnalytics.flushEvents()
                      .then(() => toast.success('Data analitik berhasil dikirim ke server'))
                      .catch(() => toast.error('Gagal mengirim data analitik'));
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  Sinkronkan Data
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Daily Activity Chart */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4">Aktivitas Harian</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={formatDailyActivityData()}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="count"
                    name="Jumlah Cetakan"
                    stroke="#0088FE"
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Printer Usage Chart */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4">Penggunaan Printer</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={formatPrinterUsageData()}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Jumlah Cetakan" fill="#00C49F" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Error Breakdown Chart */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4">Tipe Kesalahan</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={formatErrorData()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="type"
                  >
                    {formatErrorData().map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={ERROR_COLORS[entry.type as keyof typeof ERROR_COLORS] || COLORS[index % COLORS.length]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* Success Rate Chart */}
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4">Tingkat Keberhasilan Cetak</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Berhasil', value: analyticsData?.summary.successfulPrints || 0 },
                      { name: 'Gagal', value: analyticsData?.summary.failedPrints || 0 }
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="#4CAF50" />
                    <Cell fill="#F44336" />
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* Recent Events Table */}
        <div className="bg-white p-4 rounded-lg shadow-md mb-8">
          <h3 className="text-lg font-semibold mb-4">Aktivitas Terbaru</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-left">Waktu</th>
                  <th className="px-4 py-2 text-left">Jenis</th>
                  <th className="px-4 py-2 text-left">Printer</th>
                  <th className="px-4 py-2 text-left">Dokumen</th>
                  <th className="px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {analyticsData?.recentEvents.map((event) => (
                  <tr key={event.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-2">{formatDate(event.timestamp)}</td>
                    <td className="px-4 py-2">{event.eventType}</td>
                    <td className="px-4 py-2">{event.printerName || '-'}</td>
                    <td className="px-4 py-2">{event.documentType || '-'}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        event.eventType === 'print_success' 
                          ? 'bg-green-100 text-green-800' 
                          : event.eventType === 'print_error'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {event.eventType === 'print_success' 
                          ? 'Berhasil' 
                          : event.eventType === 'print_error'
                          ? 'Gagal'
                          : 'Info'
                        }
                      </span>
                    </td>
                  </tr>
                ))}
                
                {(!analyticsData?.recentEvents || analyticsData.recentEvents.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-4 py-2 text-center text-gray-500">
                      Tidak ada aktivitas terbaru
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Troubleshooting Tips */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Tips Pemecahan Masalah</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 border border-gray-200 rounded">
              <h4 className="font-semibold mb-2">Error Koneksi</h4>
              <ul className="list-disc ml-5 text-sm text-gray-600">
                <li>Pastikan printer dalam keadaan hidup</li>
                <li>Periksa kabel USB atau koneksi Bluetooth</li>
                <li>Restart browser atau aplikasi</li>
                <li>Pastikan printer terinstal dengan benar</li>
              </ul>
            </div>
            
            <div className="p-3 border border-gray-200 rounded">
              <h4 className="font-semibold mb-2">Error Kertas Habis</h4>
              <ul className="list-disc ml-5 text-sm text-gray-600">
                <li>Tambahkan kertas thermal baru</li>
                <li>Pastikan penutup printer tertutup rapat</li>
                <li>Periksa sensor kertas untuk debu atau kotoran</li>
              </ul>
            </div>
            
            <div className="p-3 border border-gray-200 rounded">
              <h4 className="font-semibold mb-2">Printer Offline</h4>
              <ul className="list-disc ml-5 text-sm text-gray-600">
                <li>Periksa status power dan koneksi</li>
                <li>Restart printer</li>
                <li>Periksa driver printer</li>
                <li>Untuk printer jaringan, periksa koneksi jaringan</li>
              </ul>
            </div>
            
            <div className="p-3 border border-gray-200 rounded">
              <h4 className="font-semibold mb-2">Masalah Izin</h4>
              <ul className="list-disc ml-5 text-sm text-gray-600">
                <li>Klik izinkan ketika browser meminta izin</li>
                <li>Periksa pengaturan keamanan browser</li>
                <li>Gunakan browser yang mendukung Web Serial API (Chrome, Edge)</li>
                <li>Periksa pengaturan printer pada halaman Admin</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default PrinterAnalytics;
