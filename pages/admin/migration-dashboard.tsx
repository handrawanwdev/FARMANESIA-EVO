import React, { useState, useEffect, Fragment } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import Head from 'next/head';
import { ArrowDownIcon, ArrowUpIcon, ChartBarIcon, ClockIcon, CogIcon, ExclamationCircleIcon, ArrowPathIcon as RefreshIcon, XMarkIcon as XIcon, UserGroupIcon, AdjustmentsVerticalIcon as AdjustmentsIcon, BellIcon, ArrowDownTrayIcon as DownloadIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import notificationService from '../../services/api/notificationService';
import { Dialog, Transition } from '@headlessui/react';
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
  const [endpointStatistics, setEndpointStatistics] = useState<Record<string, any>>({});
  const [endpointFilter, setEndpointFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [sortBy, setSortBy] = useState("avgResponseTime");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);
  const [useSequelize, setUseSequelize] = useState(true); // Default to Sequelize as the primary ORM
  
  // Drill-down modal state
  const [showEndpointModal, setShowEndpointModal] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState<{method: string, endpoint: string} | null>(null);
  const [endpointDetails, setEndpointDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  // Dashboard settings
  const [dashboardSettings, setDashboardSettings] = useState({    
    refreshInterval: 60, // dalam detik
    errorRateThreshold: 5, // dalam persen
    defaultSortColumn: 'errorRate',
    defaultSortDirection: 'desc' as 'asc' | 'desc',
    alertConfig: {
      enabled: false,
      responseTimeThreshold: 500, // dalam milidetik
      errorRateAlertThreshold: 10, // dalam persen
      requestVolumeThreshold: 1000, // requests per hour
      alertRecipients: [] as string[] // empty array means notify all admins
    }
  });
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [migrationProgress, setMigrationProgress] = useState({
    inventory: { total: 8, migrated: 4 },
    purchasing: { total: 6, migrated: 2 },
    finance: { total: 10, migrated: 1 },
    clinic: { total: 12, migrated: 0 }
  });
  const [migratedEndpoints, setMigratedEndpoints] = useState([
    { module: 'inventory', name: '/api/inventory/products.ts', status: 'completed', date: '2025-08-15' },
    { module: 'inventory', name: '/api/inventory/products/toling.ts', status: 'completed', date: '2025-08-14' },
    { module: 'inventory', name: '/api/inventory/stock/search.ts', status: 'completed', date: '2025-08-17' },
    { module: 'inventory', name: '/api/inventory/stock/[id].ts', status: 'completed', date: '2025-08-17' },
    { module: 'purchasing', name: '/api/purchasing/suppliers.ts', status: 'completed', date: '2025-08-10' },
    { module: 'purchasing', name: '/api/purchasing/analytics/suppliers.ts', status: 'completed', date: '2025-08-12' },
    { module: 'finance', name: '/api/finance/invoices.ts', status: 'in_progress', date: '2025-08-19' },
  ]);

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
      fetchEndpointStatistics();
      
      // Periksa pengaturan USE_SEQUELIZE
      checkSequelizeStatus();
      
      // Load saved settings from API
      async function loadSavedSettings() {
        try {
          const response = await fetch('/api/admin/dashboard-settings');
          const result = await response.json();
          
          if (result.success && result.data) {
            setDashboardSettings(result.data);
            // Apply loaded sort settings
            setSortBy(result.data.defaultSortColumn);
            setSortDirection(result.data.defaultSortDirection);
          }
        } catch (error) {
          console.error('Error loading dashboard settings:', error);
        }
      }
      
      loadSavedSettings();
      
      // Buat interval untuk refresh data dengan interval dari settings
      const interval = setInterval(() => {
        fetchData();
        fetchEndpointStatistics();
      }, dashboardSettings.refreshInterval * 1000);
      return () => clearInterval(interval);
    }
  }, [status, dashboardSettings.refreshInterval]);

  // We've merged this useEffect into the main one above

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
      // Jika akan menonaktifkan Sequelize (beralih ke Prisma), tampilkan konfirmasi
      if (useSequelize) {
        const confirmSwitch = confirm('Anda akan beralih ke Prisma. Sequelize adalah ORM utama yang direkomendasikan. Yakin ingin melanjutkan?');
        if (!confirmSwitch) return;
      }
      
      await axios.post('/api/admin/toggle-sequelize', {
        useSequelize: !useSequelize
      });
      setUseSequelize(!useSequelize);
      
      // Tampilkan pesan setelah toggle
      const message = !useSequelize ? 'Beralih ke Sequelize sebagai ORM utama' : 'Beralih ke Prisma (tidak disarankan untuk produksi)';
      alert(message);
    } catch (error) {
      console.error('Error toggling Sequelize status:', error);
      alert('Gagal mengubah pengaturan ORM. Silakan coba lagi.');
    }
  };

  // Reset statistik performa
  const resetStats = async () => {
    if (confirm('Apakah Anda yakin ingin mereset semua statistik performa?')) {
      try {
        await axios.post('/api/admin/reset-performance-stats');
        fetchData();
        fetchEndpointStatistics();
      } catch (error) {
        console.error('Error resetting performance stats:', error);
      }
    }
  };
  
  // Mendapatkan statistik endpoint API
  const fetchEndpointStatistics = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/admin/endpoint-statistics');
      
      // Menetapkan data statistik endpoint ke state
      const endpoints = response.data.statistics;
      setEndpointStatistics(endpoints);
      
      // Check for violations if alerting is enabled
      if (dashboardSettings.alertConfig.enabled) {
        checkThresholdViolations(endpoints);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching endpoint statistics:', error);
      setLoading(false);
    }
  };

  // Interface for performance alert violations
  interface PerformanceViolation {
    endpoint: string;
    method: string;
    conditions: string[];
    stats: {
      totalRequests: number;
      errors: number;
      errorRate: string;
      avgResponseTime: string;
      requestsPerHour: string | number;
    };
  }

  // Function to send alerts for performance threshold violations
  const sendPerformanceAlerts = async (violations: PerformanceViolation[]) => {
    const violationsCount = violations.length;
    
    // Format the alert message
    const notification = {
      type: 'system' as 'system' | 'message' | 'follow_up' | 'appointment' | 'medication' | 'task',
      title: `Peringatan Performa ${violationsCount} Endpoint`,
      message: `${violationsCount} endpoint melebihi ambang batas performa yang ditentukan.`,
      important: true,
      data: {
        referenceType: 'endpoint_alert',
        actionUrl: '/admin/migration-dashboard',
        violations
      }
    };

    try {
      // If specific recipients are configured, send notifications to them
      if (dashboardSettings.alertConfig.alertRecipients.length > 0) {
        for (const recipient of dashboardSettings.alertConfig.alertRecipients) {
          await notificationService.sendNotification(recipient, notification);
        }
        console.log(`Sent performance alerts to ${dashboardSettings.alertConfig.alertRecipients.length} specific recipients`);
      } else {
        // Otherwise post to backend API to notify all admins
        await axios.post('/api/admin/performance-alerts', {
          notification,
          violations
        });
        console.log('Posted performance alerts to backend API for distribution to all admins');
      }
    } catch (error) {
      console.error('Error sending performance alerts:', error);
    }
  };

  // Function to check for performance threshold violations and send alerts
  const checkThresholdViolations = async (stats: Record<string, any>): Promise<void> => {
    try {
      const violations: PerformanceViolation[] = [];
      
      // Check each endpoint for threshold violations
      Object.entries(stats).forEach(([key, stat]: [string, any]) => {
        const [method, endpoint] = key.split(' ');
        const alertConditions: string[] = [];
        
        // Check response time threshold
        if (stat.avgResponseTime > dashboardSettings.alertConfig.responseTimeThreshold) {
          alertConditions.push(`Average response time (${stat.avgResponseTime.toFixed(2)}ms) exceeds threshold (${dashboardSettings.alertConfig.responseTimeThreshold}ms)`);
        }
        
        // Check error rate threshold
        const errorRate = (stat.errors / (stat.totalRequests || 1)) * 100;
        if (errorRate > dashboardSettings.alertConfig.errorRateAlertThreshold) {
          alertConditions.push(`Error rate (${errorRate.toFixed(2)}%) exceeds threshold (${dashboardSettings.alertConfig.errorRateAlertThreshold}%)`);
        }
        
        // Check request volume threshold (if this property exists)
        if (stat.requestsPerHour && 
            stat.requestsPerHour > dashboardSettings.alertConfig.requestVolumeThreshold) {
          alertConditions.push(`Request volume (${stat.requestsPerHour}/hour) exceeds threshold (${dashboardSettings.alertConfig.requestVolumeThreshold}/hour)`);
        }
        
        // If any thresholds violated, add to violations list
        if (alertConditions.length > 0) {
          violations.push({
            endpoint,
            method,
            conditions: alertConditions,
            stats: {
              totalRequests: stat.totalRequests,
              errors: stat.errors,
              errorRate: errorRate.toFixed(2) + '%',
              avgResponseTime: stat.avgResponseTime.toFixed(2) + 'ms',
              requestsPerHour: stat.requestsPerHour || 'N/A'
            }
          });
        }
      });
      
      // If violations found, send alerts
      if (violations.length > 0) {
        await sendPerformanceAlerts(violations);
      }
    } catch (error) {
      console.error('Error checking threshold violations:', error);
    }
  };
  
  // Mendapatkan detail lengkap untuk endpoint tertentu
  const fetchEndpointDetails = async (method: string, endpoint: string) => {
    setLoadingDetails(true);
    try {
      const response = await axios.get('/api/admin/endpoint-statistics', {
        params: { method, endpoint }
      });
      
      if (response.data.success && response.data.data) {
        setEndpointDetails(response.data.data);
      } else {
        setEndpointDetails(null);
        console.error('No data found for endpoint:', `${method}:${endpoint}`);
      }
    } catch (error) {
      console.error('Error fetching endpoint details:', error);
      setEndpointDetails(null);
    } finally {
      setLoadingDetails(false);
    }
  };
  
  // Membuka modal detail endpoint
  const openEndpointModal = (method: string, endpoint: string) => {
    setSelectedEndpoint({ method, endpoint });
    fetchEndpointDetails(method, endpoint);
    setShowEndpointModal(true);
  };
  
  // Handler untuk mengubah urutan sorting
  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDirection('desc');
    }
  };
  
  // Helper untuk mendapatkan statistik endpoint yang sudah diurutkan
  const getSortedEndpointStats = () => {
    const endpoints = Object.entries(endpointStatistics).map(([key, stats]) => ({
      key,
      ...stats
    }));
    
    // Gunakan sorting dari pengaturan dashboard jika belum ada sorting yang dipilih
    const effectiveSortBy = sortBy || dashboardSettings.defaultSortColumn;
    const effectiveSortDirection = sortBy ? sortDirection : dashboardSettings.defaultSortDirection;
    
    return endpoints.sort((a, b) => {
      if (effectiveSortBy === 'key') {
        return effectiveSortDirection === 'asc' ? a.key.localeCompare(b.key) : b.key.localeCompare(a.key);
      } else {
        const aValue = a[effectiveSortBy] || 0;
        const bValue = b[effectiveSortBy] || 0;
        return effectiveSortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
    });
  };

  // Export data dalam format yang dipilih
  const exportData = async (format: 'csv' | 'json') => {
    try {
      // Dapatkan data
      const statsResponse = await axios.get('/api/admin/performance-stats');
      const perfResponse = await axios.get('/api/admin/performance-logs');
      const migrationData = { migrationProgress, migratedEndpoints };
      
      // Gabungkan semua data
      const allData = {
        stats: statsResponse.data,
        performanceData,
        errorData,
        recentRequests: perfResponse.data.recentRequests,
        migrationProgress: migrationData
      };
      
      let exportContent = '';
      let filename = `farmanesia-migration-stats-${new Date().toISOString().split('T')[0]}`;
      
      if (format === 'json') {
        // Format JSON
        exportContent = JSON.stringify(allData, null, 2);
        filename += '.json';
        downloadFile(exportContent, filename, 'application/json');
      } else {
        // Format CSV
        // Statistik utama
        exportContent = 'ORM,Operations,Errors,AvgTime,MaxTime\n';
        exportContent += `Prisma,${stats.prisma.operations},${stats.prisma.errors},${stats.prisma.avgTime},${stats.prisma.maxTime}\n`;
        exportContent += `Sequelize,${stats.sequelize.operations},${stats.sequelize.errors},${stats.sequelize.avgTime},${stats.sequelize.maxTime}\n\n`;
        
        // Progress migrasi
        exportContent += 'Module,Total,Migrated,Percentage\n';
        Object.entries(migrationProgress).forEach(([module, data]) => {
          const percentage = Math.round((data.migrated / data.total) * 100);
          exportContent += `${module},${data.total},${data.migrated},${percentage}%\n`;
        });
        
        exportContent += '\nMigrated Endpoints\n';
        exportContent += 'Module,Endpoint,Status,Date\n';
        migratedEndpoints.forEach(endpoint => {
          exportContent += `${endpoint.module},${endpoint.name},${endpoint.status},${endpoint.date}\n`;
        });
        
        filename += '.csv';
        downloadFile(exportContent, filename, 'text/csv');
      }
      
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Gagal mengekspor data. Silakan coba lagi.');
    }
  };
  
  // Fungsi untuk download file
  const downloadFile = (content: string, filename: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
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
              <span className="text-sm font-medium text-gray-700">Sequelize (ORM Utama):</span>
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
              {useSequelize ? 'Gunakan Prisma' : 'Gunakan Sequelize'}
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
            <div className="relative inline-block">
              <button
                onClick={() => document.getElementById('exportDropdown')?.classList.toggle('hidden')}
                className="bg-gray-100 text-gray-700 px-3 py-1 rounded-md text-sm border border-gray-300 hover:bg-gray-200 transition flex items-center"
              >
                <DownloadIcon className="h-4 w-4 mr-1" />
                Export Data
              </button>
              <div id="exportDropdown" className="hidden absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 py-1">
                <button onClick={() => exportData('csv')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  Export sebagai CSV
                </button>
                <button onClick={() => exportData('json')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  Export sebagai JSON
                </button>
              </div>
            </div>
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

        {/* Progress Migrasi Endpoint */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Progress Migrasi Endpoint</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {Object.entries(migrationProgress).map(([module, data]) => {
              const percentage = Math.round((data.migrated / data.total) * 100);
              return (
                <div key={module} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-medium text-gray-700 capitalize">{module}</h3>
                    <span className="text-sm font-semibold">
                      {data.migrated}/{data.total}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className={`${colors.gradient} h-2.5 rounded-full`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <div className="mt-2 text-sm text-gray-500 text-right">{percentage}% selesai</div>
                </div>
              );
            })}
          </div>
          
          <h3 className="text-md font-medium text-gray-700 mb-3">Detail Endpoint yang Dimigrasi</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Modul</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Endpoint</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal Migrasi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {migratedEndpoints.map((endpoint, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{endpoint.module}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">{endpoint.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span 
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${endpoint.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}
                      >
                        {endpoint.status === 'completed' ? 'Selesai' : 'Dalam Proses'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{endpoint.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Daftar Request Terkini */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100 mb-6">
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

        {/* Statistik Performa Endpoint API */}
        <div className="bg-white rounded-xl shadow-sm p-5 border border-red-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Statistik Performa Endpoint API</h2>
            <div className="flex items-center space-x-2">
              <div>
                <label htmlFor="methodFilter" className="block text-sm font-medium text-gray-700">Metode</label>
                <select
                  id="methodFilter"
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
                >
                  <option value="">Semua</option>
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>
              <div>
                <label htmlFor="endpointFilter" className="block text-sm font-medium text-gray-700">Endpoint</label>
                <input
                  type="text"
                  id="endpointFilter"
                  value={endpointFilter}
                  onChange={(e) => setEndpointFilter(e.target.value)}
                  placeholder="Cari endpoint..."
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
                />
              </div>
              <button
                onClick={fetchEndpointStatistics}
                className="mt-6 bg-gray-100 text-gray-700 px-3 py-2 rounded-md text-sm border border-gray-300 hover:bg-gray-200 transition flex items-center"
              >
                <RefreshIcon className="h-4 w-4 mr-1" />
                Terapkan Filter
              </button>
              <button
                onClick={() => setShowSettingsModal(true)}
                className="mt-6 bg-gray-100 text-gray-700 p-2 rounded-full border border-gray-300 hover:bg-gray-200 transition flex items-center"
                title="Pengaturan Dashboard"
              >
                <CogIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          {Object.keys(endpointStatistics).length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              Belum ada statistik endpoint yang dicatat
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('key')}
                    >
                      Endpoint
                      {sortBy === 'key' && (
                        sortDirection === 'asc' ? '▲' : '▼'
                      )}
                    </th>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('totalRequests')}
                    >
                      Total Request
                      {sortBy === 'totalRequests' && (
                        sortDirection === 'asc' ? '▲' : '▼'
                      )}
                    </th>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('errorRate')}
                    >
                      Error Rate
                      {sortBy === 'errorRate' && (
                        sortDirection === 'asc' ? '▲' : '▼'
                      )}
                    </th>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('avgResponseTime')}
                    >
                      Waktu Rata-rata (ms)
                      {sortBy === 'avgResponseTime' && (
                        sortDirection === 'asc' ? '▲' : '▼'
                      )}
                    </th>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('p95ResponseTime')}
                    >
                      P95 (ms)
                      {sortBy === 'p95ResponseTime' && (
                        sortDirection === 'asc' ? '▲' : '▼'
                      )}
                    </th>
                    <th 
                      scope="col" 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                      onClick={() => handleSort('maxResponseTime')}
                    >
                      Max (ms)
                      {sortBy === 'maxResponseTime' && (
                        sortDirection === 'asc' ? '▲' : '▼'
                      )}
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Terakhir Diakses
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {getSortedEndpointStats().map((endpoint) => {
                    const [method, path] = endpoint.key.split(':', 2);
                    return (
                      <tr 
                        key={endpoint.key} 
                        className="hover:bg-gray-50 cursor-pointer" 
                        onClick={() => openEndpointModal(method, path)}
                        title="Klik untuk melihat detail endpoint"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">{endpoint.key}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{endpoint.totalRequests}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                              ${endpoint.errorRate > dashboardSettings.errorRateThreshold ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                              {endpoint.errorRate.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{endpoint.avgResponseTime.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{endpoint.p95ResponseTime.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{endpoint.maxResponseTime.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(endpoint.lastUpdated).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          
          <div className="mt-4 text-sm text-gray-500">
            <p>* Klik header kolom untuk mengurutkan data. Klik baris untuk melihat detail endpoint.</p>
          </div>
        </div>
        
        {/* Modal Pengaturan Dashboard */}
        <Transition appear show={showSettingsModal} as={Fragment}>
          <Dialog as="div" className="relative z-10" onClose={() => setShowSettingsModal(false)}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black bg-opacity-25" />
            </Transition.Child>

            <div className="fixed inset-0 overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4 text-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all border border-red-100">
                    <Dialog.Title
                      as="h3"
                      className="text-lg font-medium leading-6 text-gray-900 flex justify-between items-center"
                    >
                      Pengaturan Dashboard
                      <button
                        type="button"
                        className="rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
                        onClick={() => setShowSettingsModal(false)}
                      >
                        <span className="sr-only">Close</span>
                        <XIcon className="h-6 w-6" aria-hidden="true" />
                      </button>
                    </Dialog.Title>
                    
                    <div className="mt-4 space-y-4">
                      <h4 className="font-medium text-gray-700 border-b pb-2">Pengaturan Dasar</h4>
                      <div>
                        <label htmlFor="refreshInterval" className="flex items-center text-sm font-medium text-gray-700">
                          <ClockIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Interval refresh data (detik)
                        </label>
                        <input
                          type="number"
                          id="refreshInterval"
                          min="10"
                          max="300"
                          value={dashboardSettings.refreshInterval}
                          onChange={(e) => setDashboardSettings({...dashboardSettings, refreshInterval: parseInt(e.target.value) || 60})}
                          className="mt-1 block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="errorRateThreshold" className="flex items-center text-sm font-medium text-gray-700">
                          <ExclamationCircleIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Batas error rate untuk peringatan (%)
                        </label>
                        <input
                          type="number"
                          id="errorRateThreshold"
                          min="1"
                          max="20"
                          value={dashboardSettings.errorRateThreshold}
                          onChange={(e) => setDashboardSettings({...dashboardSettings, errorRateThreshold: parseInt(e.target.value) || 5})}
                          className="mt-1 block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="defaultSortColumn" className="flex items-center text-sm font-medium text-gray-700">
                          <ChartBarIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Kolom urutan default
                        </label>
                        <select
                          id="defaultSortColumn"
                          value={dashboardSettings.defaultSortColumn}
                          onChange={(e) => setDashboardSettings({...dashboardSettings, defaultSortColumn: e.target.value})}
                          className="mt-1 block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
                        >
                          <option value="key">Endpoint</option>
                          <option value="totalRequests">Total Request</option>
                          <option value="errorRate">Error Rate</option>
                          <option value="avgResponseTime">Waktu Rata-rata</option>
                          <option value="p95ResponseTime">P95</option>
                          <option value="maxResponseTime">Waktu Max</option>
                        </select>
                      </div>
                      
                      <div>
                        <label htmlFor="defaultSortDirection" className="flex items-center text-sm font-medium text-gray-700">
                          <ArrowDownIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Arah urutan default
                        </label>
                        <select
                          id="defaultSortDirection"
                          value={dashboardSettings.defaultSortDirection}
                          onChange={(e) => setDashboardSettings({...dashboardSettings, defaultSortDirection: e.target.value as "asc" | "desc"})}
                          className="mt-1 block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
                        >
                          <option value="asc">Naik (A-Z, 0-9)</option>
                          <option value="desc">Turun (Z-A, 9-0)</option>
                        </select>
                      </div>
                      
                      <h4 className="font-medium text-gray-700 border-b pb-2 mt-6">Pengaturan Notifikasi</h4>
                      <div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="enableAlerts"
                            checked={dashboardSettings.alertConfig.enabled}
                            onChange={(e) => setDashboardSettings({
                              ...dashboardSettings,
                              alertConfig: {
                                ...dashboardSettings.alertConfig,
                                enabled: e.target.checked
                              }
                            })}
                            className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                          />
                          <label htmlFor="enableAlerts" className="ml-2 flex items-center text-sm font-medium text-gray-700">
                            <BellIcon className="h-5 w-5 mr-2 text-gray-500" />
                            Aktifkan notifikasi performa
                          </label>
                        </div>
                      </div>
                      
                      <div>
                        <label htmlFor="responseTimeThreshold" className="flex items-center text-sm font-medium text-gray-700">
                          <ClockIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Batas waktu respons untuk alert (ms)
                        </label>
                        <input
                          type="number"
                          id="responseTimeThreshold"
                          min="100"
                          max="2000"
                          disabled={!dashboardSettings.alertConfig.enabled}
                          value={dashboardSettings.alertConfig.responseTimeThreshold}
                          onChange={(e) => setDashboardSettings({
                            ...dashboardSettings,
                            alertConfig: {
                              ...dashboardSettings.alertConfig,
                              responseTimeThreshold: parseInt(e.target.value) || 500
                            }
                          })}
                          className="mt-1 block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md disabled:bg-gray-100 disabled:text-gray-500"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="errorRateAlertThreshold" className="flex items-center text-sm font-medium text-gray-700">
                          <ExclamationCircleIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Batas error rate untuk alert (%)
                        </label>
                        <input
                          type="number"
                          id="errorRateAlertThreshold"
                          min="5"
                          max="30"
                          disabled={!dashboardSettings.alertConfig.enabled}
                          value={dashboardSettings.alertConfig.errorRateAlertThreshold}
                          onChange={(e) => setDashboardSettings({
                            ...dashboardSettings,
                            alertConfig: {
                              ...dashboardSettings.alertConfig,
                              errorRateAlertThreshold: parseInt(e.target.value) || 10
                            }
                          })}
                          className="mt-1 block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md disabled:bg-gray-100 disabled:text-gray-500"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="requestVolumeThreshold" className="flex items-center text-sm font-medium text-gray-700">
                          <AdjustmentsIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Batas volume request/jam untuk alert
                        </label>
                        <input
                          type="number"
                          id="requestVolumeThreshold"
                          min="100"
                          max="5000"
                          step="100"
                          disabled={!dashboardSettings.alertConfig.enabled}
                          value={dashboardSettings.alertConfig.requestVolumeThreshold}
                          onChange={(e) => setDashboardSettings({
                            ...dashboardSettings,
                            alertConfig: {
                              ...dashboardSettings.alertConfig,
                              requestVolumeThreshold: parseInt(e.target.value) || 1000
                            }
                          })}
                          className="mt-1 block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md disabled:bg-gray-100 disabled:text-gray-500"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="alertRecipients" className="flex items-center text-sm font-medium text-gray-700">
                          <UserGroupIcon className="h-5 w-5 mr-2 text-gray-500" />
                          Penerima notifikasi alert (optional)
                        </label>
                        <div className="mt-2 mb-1 text-xs text-gray-500">
                          Kosong untuk semua admin, atau masukkan email yang dipisahkan dengan koma
                        </div>
                        <textarea
                          id="alertRecipients"
                          rows={2}
                          disabled={!dashboardSettings.alertConfig.enabled}
                          value={dashboardSettings.alertConfig.alertRecipients.join(", ")}
                          onChange={(e) => {
                            const emails = e.target.value.split(",").map(email => email.trim()).filter(Boolean);
                            setDashboardSettings({
                              ...dashboardSettings,
                              alertConfig: {
                                ...dashboardSettings.alertConfig,
                                alertRecipients: emails
                              }
                            });
                          }}
                          placeholder="admin@farmanesia.com, support@farmanesia.com"
                          className="mt-1 block w-full px-3 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md disabled:bg-gray-100 disabled:text-gray-500"
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end space-x-3">
                      <button
                        type="button"
                        className="inline-flex justify-center rounded-md border border-transparent bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none"
                        onClick={() => setShowSettingsModal(false)}
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        className={`${colors.gradient} inline-flex justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white hover:opacity-90 focus:outline-none`}
                        onClick={async () => {
                          // Terapkan pengaturan dan reset sorting ke default
                          setSortBy(dashboardSettings.defaultSortColumn);
                          setSortDirection(dashboardSettings.defaultSortDirection);
                          
                          try {
                            // Save settings to API for persistence
                            const response = await fetch('/api/admin/dashboard-settings', {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                              },
                              body: JSON.stringify({ settings: dashboardSettings }),
                            });
                            
                            const result = await response.json();
                            if (!result.success) {
                              console.error('Failed to save dashboard settings:', result.message);
                            }
                          } catch (error) {
                            console.error('Error saving dashboard settings:', error);
                          }
                          
                          setShowSettingsModal(false);
                        }}
                      >
                        Simpan
                      </button>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>
        
        {/* Modal Detail Endpoint */}
        <Transition appear show={showEndpointModal} as={Fragment}>
          <Dialog as="div" className="relative z-10" onClose={() => setShowEndpointModal(false)}>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black bg-opacity-25" />
            </Transition.Child>

            <div className="fixed inset-0 overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4 text-center">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <Dialog.Panel className="w-full max-w-3xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all border border-red-100">
                    <Dialog.Title
                      as="h3"
                      className="text-lg font-bold leading-6 text-gray-900 flex justify-between items-center"
                    >
                      {selectedEndpoint && (
                        <span className="font-mono">
                          {selectedEndpoint.method}:{selectedEndpoint.endpoint}
                        </span>
                      )}
                      <button
                        type="button"
                        className="rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
                        onClick={() => setShowEndpointModal(false)}
                      >
                        <span className="sr-only">Close</span>
                        <XIcon className="h-6 w-6" aria-hidden="true" />
                      </button>
                    </Dialog.Title>
                    
                    <div className="mt-4">
                      {loadingDetails ? (
                        <div className="flex justify-center py-10">
                          <RefreshIcon className="h-8 w-8 text-red-500 animate-spin" />
                        </div>
                      ) : !endpointDetails ? (
                        <div className="text-center py-10 text-gray-500">
                          Data tidak tersedia untuk endpoint ini
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {/* Statistik Utama */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <p className="text-sm text-gray-500 mb-1">Total Request</p>
                              <p className="text-2xl font-bold">{endpointDetails.statistics?.totalRequests || 0}</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <p className="text-sm text-gray-500 mb-1">Error Rate</p>
                              <p className={`text-2xl font-bold ${(endpointDetails.statistics?.errorRate || 0) > dashboardSettings.errorRateThreshold ? 'text-red-600' : 'text-green-600'}`}>
                                {(endpointDetails.statistics?.errorRate || 0).toFixed(1)}%
                              </p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <p className="text-sm text-gray-500 mb-1">Waktu Rata-rata</p>
                              <p className="text-2xl font-bold">{(endpointDetails.statistics?.avgResponseTime || 0).toFixed(2)} ms</p>
                            </div>
                          </div>
                          
                          {/* Performance Metrics */}
                          <div>
                            <h4 className="text-md font-semibold mb-2">Metrik Performa</h4>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                              <div className="bg-gray-50 p-3 rounded">
                                <p className="text-xs text-gray-500">Min (ms)</p>
                                <p className="text-lg font-bold">{(endpointDetails.statistics?.minResponseTime || 0).toFixed(2)}</p>
                              </div>
                              <div className="bg-gray-50 p-3 rounded">
                                <p className="text-xs text-gray-500">P95 (ms)</p>
                                <p className="text-lg font-bold">{(endpointDetails.statistics?.p95ResponseTime || 0).toFixed(2)}</p>
                              </div>
                              <div className="bg-gray-50 p-3 rounded">
                                <p className="text-xs text-gray-500">P99 (ms)</p>
                                <p className="text-lg font-bold">{(endpointDetails.statistics?.p99ResponseTime || 0).toFixed(2)}</p>
                              </div>
                              <div className="bg-gray-50 p-3 rounded">
                                <p className="text-xs text-gray-500">Max (ms)</p>
                                <p className="text-lg font-bold">{(endpointDetails.statistics?.maxResponseTime || 0).toFixed(2)}</p>
                              </div>
                            </div>
                          </div>
                          
                          {/* Recent Requests */}
                          <div>
                            <h4 className="text-md font-semibold mb-2">Request Terbaru</h4>
                            {endpointDetails.metrics && endpointDetails.metrics.length > 0 ? (
                              <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                  <thead className="bg-gray-50">
                                    <tr>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu (ms)</th>
                                      <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                    </tr>
                                  </thead>
                                  <tbody className="bg-white divide-y divide-gray-200">
                                    {endpointDetails.metrics.slice(0, 10).map((metric: { timestamp: string; isSuccess: boolean; statusCode: number; responseTime: number; userId?: string }, index: number) => (
                                      <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                          {new Date(metric.timestamp).toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap">
                                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${metric.isSuccess ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {metric.statusCode} {metric.isSuccess ? 'OK' : 'Error'}
                                          </span>
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                          {metric.responseTime.toFixed(2)}
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                          {metric.userId || 'anonymous'}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <div className="text-center py-6 text-gray-500 bg-gray-50 rounded">
                                Tidak ada data request terbaru
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>
      </main>
    </div>
  );
}
