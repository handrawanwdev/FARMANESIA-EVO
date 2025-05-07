import React, { useState, useEffect } from 'react';
import { 
  FaChartLine, FaExclamationTriangle,
  FaUserMd, FaPercentage, FaArrowUp, FaArrowDown
} from 'react-icons/fa';
import { FaMoneyBillWave } from 'react-icons/fa';
import { FaShoppingCart } from 'react-icons/fa';
import { FaPills } from 'react-icons/fa';

interface MetricCardProps {
  title: string;
  value: string | number;
  trend?: number;
  icon: React.ReactNode;
  trendLabel?: string;
  color: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, value, trend, icon, trendLabel, color 
}) => {
  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend > 0) return <FaArrowUp className="text-green-500" />;
    if (trend < 0) return <FaArrowDown className="text-red-500" />;
    return null;
  };

  const getTrendClass = () => {
    if (!trend) return '';
    if (trend > 0) return 'text-green-600';
    if (trend < 0) return 'text-red-600';
    return '';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 border-l-4" style={{ borderLeftColor: color }}>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {trend && (
            <div className="flex items-center mt-1 text-sm">
              <span className={getTrendClass()}>
                {getTrendIcon()}
                {Math.abs(trend)}%
              </span>
              {trendLabel && <span className="text-gray-500 ml-1">{trendLabel}</span>}
            </div>
          )}
        </div>
        <div className="p-2 rounded-full" style={{ backgroundColor: `${color}20` }}>
          {icon}
        </div>
      </div>
    </div>
  );
};

interface PharmacyAnalyticsProps {
  pharmacyId?: string | number;
}

const PharmacyAnalytics: React.FC<PharmacyAnalyticsProps> = ({ pharmacyId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  // Mock data - in real app would be fetched from an API
  const [analytics, setAnalytics] = useState({
    totalRevenue: 'Rp 1.25 M',
    revenueTrend: 12.5,
    averageTransactionValue: 'Rp 150K',
    avgTransactionTrend: 5.2,
    totalTransactions: 8350,
    transactionTrend: -3.1,
    activeCustomers: 1254,
    customerTrend: 8.3,
    topSellingProducts: [
      { name: 'Paracetamol 500mg', sales: 1250, trend: 5.2 },
      { name: 'Vitamin C 1000mg', sales: 980, trend: 18.3 },
      { name: 'Amoxicillin 500mg', sales: 780, trend: -2.4 },
      { name: 'Blood Pressure Monitor', sales: 350, trend: 22.1 },
      { name: 'Antacid Tablet', sales: 340, trend: 3.5 }
    ],
    inventoryAlerts: [
      { name: 'Paracetamol 500mg', stock: 50, minStock: 100, status: 'low' },
      { name: 'Insulin Pen', stock: 8, minStock: 20, status: 'critical' },
      { name: 'Antihistamine Syrup', stock: 15, minStock: 25, status: 'low' }
    ],
    customerSegments: [
      { segment: 'Reguler', percentage: 45, trend: 2.1 },
      { segment: 'Senior', percentage: 30, trend: 5.4 },
      { segment: 'BPJS', percentage: 15, trend: -1.2 },
      { segment: 'Korporat', percentage: 10, trend: 7.8 }
    ],
    prescriptionMetrics: {
      totalPrescriptions: 450,
      trend: 4.3,
      averageValue: 'Rp 230K',
      commonDoctors: [
        { name: 'dr. Budi Santoso', count: 45, specialization: 'Umum' },
        { name: 'dr. Dewi Angraini, Sp.PD', count: 38, specialization: 'Penyakit Dalam' },
        { name: 'dr. Rahmat Hidayat, Sp.A', count: 27, specialization: 'Anak' }
      ]
    },
    performanceMetrics: {
      grossProfitMargin: 32.5,
      operatingExpenseRatio: 18.3,
      inventoryTurnover: 4.2,
      salesPerEmployee: 'Rp 25.4 Juta'
    }
  });

  // Fetch data when component mounts or pharmacyId changes
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // If we had a real API, we would fetch data here
        // const response = await fetch(`/api/pharmacy-analytics/${pharmacyId}`);
        // if (!response.ok) throw new Error('Failed to fetch analytics data');
        // const data = await response.json();
        // setAnalytics(data);
        
        // For now, just use the mock data that's already set
        setLoading(false);
      } catch (err) {
        console.error('Error fetching pharmacy analytics:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
        setLoading(false);
      }
    };
    
    fetchData();
  }, [pharmacyId]);

  // Show loading state
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm p-4 border-l-4 border-gray-300">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <FaExclamationTriangle className="h-5 w-5 text-red-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Terjadi kesalahan saat memuat data analitik
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p>Silakan coba muat ulang halaman. Error: {error.message}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-3">Ikhtisar Kinerja</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Pendapatan"
            value={analytics.totalRevenue || 'N/A'}
            trend={analytics.revenueTrend}
            trendLabel="vs bulan lalu"
            icon={<FaMoneyBillWave className="text-blue-600" size={20} />}
            color="#3B82F6"
          />
          <MetricCard
            title="Nilai Transaksi Rata-rata"
            value={analytics.averageTransactionValue || 'N/A'}
            trend={analytics.avgTransactionTrend}
            trendLabel="vs bulan lalu"
            icon={<FaShoppingCart className="text-orange-600" size={20} />}
            color="#F97316"
          />
          <MetricCard
            title="Total Transaksi"
            value={analytics.totalTransactions || 0}
            trend={analytics.transactionTrend}
            trendLabel="vs bulan lalu"
            icon={<FaChartLine className="text-purple-600" size={20} />}
            color="#9333EA"
          />
          <MetricCard
            title="Pelanggan Aktif"
            value={analytics.activeCustomers || 0}
            trend={analytics.customerTrend}
            trendLabel="vs bulan lalu"
            icon={<FaUserMd className="text-green-600" size={20} />}
            color="#16A34A"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-4 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-3">Produk Terlaris</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produk</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Penjualan</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {analytics.topSellingProducts.map((product, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{product.sales} unit</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <div className="flex items-center">
                        {product.trend > 0 ? (
                          <FaArrowUp className="text-green-500 mr-1" />
                        ) : (
                          <FaArrowDown className="text-red-500 mr-1" />
                        )}
                        <span className={product.trend > 0 ? "text-green-600" : "text-red-600"}>
                          {Math.abs(product.trend)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="text-lg font-semibold mb-3">Peringatan Stok</h3>
          <div className="space-y-3">
            {analytics.inventoryAlerts.map((alert, index) => (
              <div key={index} className={`border-l-4 p-3 rounded-md ${
                alert.status === 'critical' ? 'border-red-500 bg-red-50' : 'border-yellow-500 bg-yellow-50'
              }`}>
                <div className="flex justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{alert.name}</h4>
                    <p className="text-sm text-gray-600">Stok: {alert.stock} / Min: {alert.minStock}</p>
                  </div>
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center ${
                    alert.status === 'critical' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'
                  }`}>
                    <FaExclamationTriangle size={12} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-right">
            <button className="text-sm text-orange-600 hover:text-orange-800 font-medium">Lihat Semua Peringatan</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="text-lg font-semibold mb-3">Segmentasi Pelanggan</h3>
          <div className="space-y-4">
            {analytics.customerSegments.map((segment, index) => (
              <div key={index}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{segment.segment}</span>
                  <div className="flex items-center">
                    <span className="text-sm font-semibold">{segment.percentage}%</span>
                    <span className={`text-xs ml-2 ${segment.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {segment.trend > 0 ? <FaArrowUp className="inline mr-1" size={10} /> : <FaArrowDown className="inline mr-1" size={10} />}
                      {Math.abs(segment.trend)}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      index === 0 ? 'bg-blue-600' :
                      index === 1 ? 'bg-green-500' :
                      index === 2 ? 'bg-yellow-500' : 'bg-orange-500'
                    }`}
                    style={{ width: `${segment.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="text-lg font-semibold mb-3">Metrics Resep</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-blue-50 p-3 rounded-md">
              <div className="text-sm text-gray-600">Total Resep</div>
              <div className="text-xl font-bold text-gray-900">{analytics.prescriptionMetrics.totalPrescriptions}</div>
              <div className="text-sm text-green-600 flex items-center">
                <FaArrowUp className="mr-1" size={10} />
                {analytics.prescriptionMetrics.trend}%
              </div>
            </div>
            <div className="bg-green-50 p-3 rounded-md">
              <div className="text-sm text-gray-600">Nilai Rata-rata</div>
              <div className="text-xl font-bold text-gray-900">{analytics.prescriptionMetrics.averageValue}</div>
              <div className="text-sm text-gray-500">per resep</div>
            </div>
          </div>
          <h4 className="font-medium text-gray-700 text-sm mb-2">Dokter Penulis Resep Teratas</h4>
          <div className="space-y-2">
            {analytics.prescriptionMetrics.commonDoctors.map((doctor, index) => (
              <div key={index} className="flex justify-between py-2 border-b border-gray-100">
                <div>
                  <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                  <div className="text-xs text-gray-500">{doctor.specialization}</div>
                </div>
                <div className="text-sm font-medium">{doctor.count} resep</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4">
        <h3 className="text-lg font-semibold mb-3">Metrik Profitabilitas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="text-sm text-gray-600">Gross Profit Margin</div>
            <div className="text-2xl font-bold text-gray-900 flex items-center">
              {analytics.performanceMetrics.grossProfitMargin}%
              <FaPercentage className="ml-1 text-gray-400" size={14} />
            </div>
            <div className="text-xs text-gray-500 mt-1">Pendapatan bersih dibagi pendapatan kotor</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="text-sm text-gray-600">Operating Expense Ratio</div>
            <div className="text-2xl font-bold text-gray-900 flex items-center">
              {analytics.performanceMetrics.operatingExpenseRatio}%
              <FaPercentage className="ml-1 text-gray-400" size={14} />
            </div>
            <div className="text-xs text-gray-500 mt-1">Biaya operasional dibagi pendapatan</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="text-sm text-gray-600">Inventory Turnover</div>
            <div className="text-2xl font-bold text-gray-900">
              {analytics.performanceMetrics.inventoryTurnover}x
            </div>
            <div className="text-xs text-gray-500 mt-1">Frekuensi pergantian persediaan</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="text-sm text-gray-600">Sales per Employee</div>
            <div className="text-2xl font-bold text-gray-900">
              {analytics.performanceMetrics.salesPerEmployee}
            </div>
            <div className="text-xs text-gray-500 mt-1">Pendapatan dibagi jumlah karyawan</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { MetricCard };
export default PharmacyAnalytics;
