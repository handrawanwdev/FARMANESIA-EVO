import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import Head from 'next/head';
import { ArrowUpIcon, ArrowDownIcon, ExclamationCircleIcon, CheckCircleIcon, RefreshIcon } from '@heroicons/react/solid';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

// Dashboard untuk monitoring migrasi Prisma ke Sequelize
export default function MigrationDashboard() {
  const { data: session, status } = useSession();
  const [stats, setStats] = useState({
    prisma: { operations: 0, errors: 0, avgTime: 0, maxTime: 0 },
    sequelize: { operations: 0, errors: 0, avgTime: 0, maxTime: 0 },
    comparison: { operationsRatio: 0, errorRatio: 0, avgTimeRatio: 0 }
  });
  const [recentRequests, setRecentRequests] = useState([]);
  const [performanceData, setPerformanceData] = useState({
    labels: [],
    prisma: [],
    sequelize: []
  });
  const [errorData, setErrorData] = useState({
    labels: [],
    prisma: [],
    sequelize: []
  });
  const [loading, setLoading] = useState(true);
  const [useSequelize, setUseSequelize] = useState(false);

  // Warna merah-oranye sesuai skema warna aplikasi
  const colors = {
    red: '#ef4444', 
    orange: '#f97316',
    redLight: '#fee2e2',
    orangeLight: '#ffedd5',
    gradient: 'bg-gradient-to-r from-red-600 to-orange-500'
  };

  // Efek untuk memuat data saat komponen mount
  useEffect(() => {
    if (status === 'authenticated') {
      fetchData();
      
      // Periksa pengaturan USE_SEQUELIZE
      checkSequelizeStatus();
      
      // Buat interval untuk refresh data setiap 1 menit
      const interval = setInterval(fetchData, 60000);
      return () => clearInterval(interval);
    }
  }, [status]);

  // Mendapatkan status penggunaan Sequelize
  const checkSequelizeStatus = async () => {
    try {
      const response = await axios.get('/api/admin/sequelize-status');
      setUseSequelize(response.data.useSequelize);
    } catch (error) {
      console.error('Error fetching Sequelize status:', error);
    }
  };

  // Mendapatkan data performa
  const fetchData = async () => {
    setLoading(true);
    try {
      // Mendapatkan statistik performa
      const statsResponse = await axios.get('/api/admin/performance-stats');
      setStats(statsResponse.data);
      
      // Mendapatkan data performa terkini
      const perfResponse = await axios.get('/api/admin/performance-logs');
      
      // Format data untuk grafik
      const labels = perfResponse.data.timestamps;
      const prismaPerf = perfResponse.data.prismaPerformance;
      const sequelizePerf = perfResponse.data.sequelizePerformance;
      
      setPerformanceData({
        labels,
        prisma: prismaPerf,
        sequelize: sequelizePerf
      });
      
      // Format data error
      setErrorData({
        labels,
        prisma: perfResponse.data.prismaErrors,
        sequelize: perfResponse.data.sequelizeErrors
      });
      
      // Format data request terkini
      setRecentRequests(perfResponse.data.recentRequests);
    } catch (error) {
      console.error('Error fetching performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Toggle status Sequelize
  const toggleSequelize = async () => {
    try {
      await axios.post('/api/admin/toggle-sequelize', {
        useSequelize: !useSequelize
      });
      setUseSequelize(!useSequelize);
    } catch (error) {
      console.error('Error toggling Sequelize status:', error);
    }
  };

  // Reset statistik performa
  const resetStats = async () => {
    if (confirm('Apakah Anda yakin ingin mereset semua statistik performa?')) {
      try {
        await axios.post('/api/admin/reset-performance-stats');
        fetchData();
      } catch (error) {
        console.error('Error resetting performance stats:', error);
      }
    }
  };

  // Konfigurasi grafik performa
  const performanceChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Perbandingan Waktu Eksekusi (ms)',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      }
    }
  };

  const performanceChartData = {
    labels: performanceData.labels,
    datasets: [
      {
        label: 'Prisma',
        data: performanceData.prisma,
        borderColor: colors.red,
        backgroundColor: colors.redLight,
        tension: 0.3,
      },
      {
        label: 'Sequelize',
        data: performanceData.sequelize,
        borderColor: colors.orange,
        backgroundColor: colors.orangeLight,
        tension: 0.3,
      },
    ],
  };

  // Konfigurasi grafik error
  const errorChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Error per ORM',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      }
    }
  };

  const errorChartData = {
    labels: errorData.labels,
    datasets: [
      {
        label: 'Prisma Errors',
        data: errorData.prisma,
        backgroundColor: colors.red,
      },
      {
        label: 'Sequelize Errors',
        data: errorData.sequelize,
        backgroundColor: colors.orange,
      },
    ],
  };

  // Fungsi helper untuk memformat persentase
  const formatPercent = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  // Loading state
  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className={`${colors.gradient} inline-block p-2 rounded-full mb-4`}>
            <RefreshIcon className="h-8 w-8 text-white animate-spin" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700">Memuat Dashboard...</h2>
        </div>
      </div>
    );
  }

  // Unauthorized state
  if (status !== 'authenticated' || session?.user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8 max-w-md">
          <div className="bg-red-100 p-2 rounded-full inline-block mb-4">
            <ExclamationCircleIcon className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Akses Terbatas</h2>
          <p className="text-gray-500">Hanya administrator yang dapat mengakses dashboard migrasi.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Dashboard Migrasi - Farmanesia EVO</title>
      </Head>

      <main className="container mx-auto py-6 px-4">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Migrasi Prisma ke Sequelize</h1>
            <p className="text-gray-600">Memantau performa dan stabilitas implementasi ORM</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">Sequelize:</span>
              <span 
                className={`px-3 py-1 rounded-full text-white text-sm font-medium
                  ${useSequelize ? 'bg-green-500' : 'bg-gray-500'}`}
              >
                {useSequelize ? 'AKTIF' : 'NONAKTIF'}
              </span>
            </span>
            <button
              onClick={toggleSequelize}
              className={`${colors.gradient} text-white px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition`}
            >
              {useSequelize ? 'Nonaktifkan Sequelize' : 'Aktifkan Sequelize'}
            </button>
            <button
              onClick={fetchData}
              className="bg-gray-200 p-2 rounded-full hover:bg-gray-300 transition"
              title="Refresh Data"
            >
              <RefreshIcon className="h-5 w-5 text-gray-700" />
            </button>
            <button
              onClick={resetStats}
              className="text-gray-700 px-3 py-1 rounded-md text-sm border border-gray-300 hover:bg-gray-100 transition"
            >
              Reset Statistik
            </button>
          </div>
        </div>

        {/* Statistik Performa */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100">
            <h3 className="text-sm uppercase font-semibold text-gray-500 mb-4">Operasi Database</h3>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-2xl text-gray-800">{stats.prisma.operations}</p>
                <p className="text-sm text-gray-500">Prisma</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-2xl text-gray-800">{stats.sequelize.operations}</p>
                <p className="text-sm text-gray-500">Sequelize</p>
              </div>
              <div className={`py-1 px-2 rounded flex items-center ${
                stats.comparison.operationsRatio > 1 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
              }`}>
                {stats.comparison.operationsRatio !== 1 && (
                  <>
                    {stats.comparison.operationsRatio > 1 ? 
                      <ArrowUpIcon className="h-4 w-4 mr-1" /> : 
                      <ArrowDownIcon className="h-4 w-4 mr-1" />}
                    <span className="text-sm font-medium">
                      {formatPercent(Math.abs(stats.comparison.operationsRatio - 1))}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100">
            <h3 className="text-sm uppercase font-semibold text-gray-500 mb-4">Error Rate</h3>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-2xl text-gray-800">{stats.prisma.errors}</p>
                <p className="text-sm text-gray-500">Prisma</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-2xl text-gray-800">{stats.sequelize.errors}</p>
                <p className="text-sm text-gray-500">Sequelize</p>
              </div>
              <div className={`py-1 px-2 rounded flex items-center ${
                stats.comparison.errorRatio > 1 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
              }`}>
                {stats.comparison.errorRatio !== 1 && (
                  <>
                    {stats.comparison.errorRatio > 1 ? 
                      <ArrowUpIcon className="h-4 w-4 mr-1" /> : 
                      <ArrowDownIcon className="h-4 w-4 mr-1" />}
                    <span className="text-sm font-medium">
                      {formatPercent(Math.abs(stats.comparison.errorRatio - 1))}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100">
            <h3 className="text-sm uppercase font-semibold text-gray-500 mb-4">Waktu Rata-rata (ms)</h3>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-2xl text-gray-800">{stats.prisma.avgTime.toFixed(1)}</p>
                <p className="text-sm text-gray-500">Prisma</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-2xl text-gray-800">{stats.sequelize.avgTime.toFixed(1)}</p>
                <p className="text-sm text-gray-500">Sequelize</p>
              </div>
              <div className={`py-1 px-2 rounded flex items-center ${
                stats.comparison.avgTimeRatio > 1 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
              }`}>
                {stats.comparison.avgTimeRatio !== 1 && (
                  <>
                    {stats.comparison.avgTimeRatio > 1 ? 
                      <ArrowUpIcon className="h-4 w-4 mr-1" /> : 
                      <ArrowDownIcon className="h-4 w-4 mr-1" />}
                    <span className="text-sm font-medium">
                      {formatPercent(Math.abs(stats.comparison.avgTimeRatio - 1))}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100">
            <h3 className="text-sm uppercase font-semibold text-gray-500 mb-4">Waktu Max (ms)</h3>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-bold text-2xl text-gray-800">{stats.prisma.maxTime.toFixed(1)}</p>
                <p className="text-sm text-gray-500">Prisma</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-2xl text-gray-800">{stats.sequelize.maxTime.toFixed(1)}</p>
                <p className="text-sm text-gray-500">Sequelize</p>
              </div>
            </div>
          </div>
        </div>

        {/* Grafik Performa */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100">
            <Line options={performanceChartOptions} data={performanceChartData} />
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100">
            <Bar options={errorChartOptions} data={errorChartData} />
          </div>
        </div>

        {/* Daftar Request Terkini */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Request Terkini</h2>
          {recentRequests.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              Belum ada request yang dicatat
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ORM</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Operasi</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu (ms)</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentRequests.map((request, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{request.timestamp}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${request.orm === 'prisma' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'}`}>
                          {request.orm}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{request.operation}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{request.executionTime.toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {request.success ? (
                          <span className="flex items-center text-green-800">
                            <CheckCircleIcon className="h-5 w-5 mr-1.5 text-green-500" />
                            Sukses
                          </span>
                        ) : (
                          <span className="flex items-center text-red-800">
                            <ExclamationCircleIcon className="h-5 w-5 mr-1.5 text-red-500" />
                            Gagal
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
