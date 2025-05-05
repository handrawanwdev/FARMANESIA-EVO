import React, { useState, useEffect, useRef } from 'react';
import { FaSpinner, FaExclamationTriangle, FaFileDownload, FaInfoCircle } from 'react-icons/fa';
import { getPaymentMethodStats, PaymentMethodStats, getPaymentMethodLabel } from '../../../services/xendit-service';
import ClientOnlyChart from '@/components/common/ClientOnlyChart';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

// Skema warna sesuai dengan standar aplikasi (merah-oranye)
const COLORS = ['#ef4444', '#f97316', '#fb923c', '#fcd34d', '#ea580c', '#9f1239'];

// Mock data untuk fallback sesuai dengan "Data Mock First" pattern
const mockPaymentMethodStats: PaymentMethodStats = {
  "VIRTUAL_ACCOUNT": 45,
  "CREDIT_CARD": 25,
  "EWALLET": 20,
  "RETAIL_OUTLET": 8,
  "QRIS": 2
};

const PaymentMethodDistribution: React.FC = () => {
  const [paymentMethodStats, setPaymentMethodStats] = useState<PaymentMethodStats>(mockPaymentMethodStats);
  const [viewType, setViewType] = useState<'pie' | 'bar'>('pie');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const chartRef = useRef<any>(null);

  useEffect(() => {
    const fetchPaymentMethodStats = async () => {
      setIsLoading(true);
      try {
        const data = await getPaymentMethodStats();
        setPaymentMethodStats(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching payment method stats:', err);
        setError('Gagal memuat data distribusi metode pembayaran');
        // Use mock data if API fails (Data Mock First pattern)
        setPaymentMethodStats(mockPaymentMethodStats);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPaymentMethodStats();
  }, []);

  // Persiapkan data untuk Recharts
  const prepareChartData = () => {
    const total = Object.values(paymentMethodStats).reduce((a, b) => a + b, 0);
    
    return Object.entries(paymentMethodStats).map(([key, value], index) => ({
      name: getPaymentMethodLabel(key),
      value: value,
      count: value,
      percentage: (value / total) * 100,
      color: COLORS[index % COLORS.length],
      key
    }));
  };

  // Format angka persentase untuk tampilan
  const formatPercentage = (percent: number) => {
    return `${percent.toFixed(1)}%`;
  };

  // Custom formatter untuk tooltip
  const customTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-red-200 shadow-sm rounded">
          <p className="font-medium text-gray-800">{payload[0].name}</p>
          <p className="text-gray-700">{`Jumlah: ${payload[0].value}`}</p>
          <p className="text-gray-700">{`Persentase: ${formatPercentage(payload[0].payload.percentage)}`}</p>
        </div>
      );
    }
    return null;
  };

  // Export data as CSV
  const exportCSV = () => {
    const data = prepareChartData();
    const csvContent = [
      ['Metode Pembayaran', 'Jumlah', 'Persentase'],
      ...data.map(item => [item.name, item.value, `${item.percentage.toFixed(1)}%`])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `metode_pembayaran_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate statistics for detailed view
  const calculateStats = () => {
    const data = prepareChartData();
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const mostUsed = data.reduce((prev, current) => (prev.value > current.value) ? prev : current, data[0]);
    const leastUsed = data.reduce((prev, current) => (prev.value < current.value) ? prev : current, data[0]);
    
    return {
      total,
      mostUsed,
      leastUsed,
      methodCount: data.length
    };
  };

  // Jika terjadi error, tampilkan pesan error
  if (error && !isLoading) {
    return (
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
        <h2 className="text-lg font-semibold mb-4">Distribusi Metode Pembayaran</h2>
        <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded relative flex items-center">
          <FaExclamationTriangle className="mr-2" />
          {error}
        </div>
      </div>
    );
  }

  const chartData = prepareChartData();
  const stats = calculateStats();

  return (
    <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Distribusi Metode Pembayaran</h2>
        
        <div className="flex space-x-2">
          {/* Toggle details button */}
          <button 
            onClick={() => setShowDetails(!showDetails)} 
            className="text-gray-500 hover:text-red-600 p-1"
            title="Detail Statistik"
          >
            <FaInfoCircle />
          </button>
          
          {/* Export button */}
          <button 
            onClick={exportCSV} 
            className="text-gray-500 hover:text-red-600 p-1"
            title="Export CSV"
          >
            <FaFileDownload />
          </button>
          
          {/* Chart type selector */}
          <div className="relative inline-block">
            <select
              value={viewType}
              onChange={(e) => setViewType(e.target.value as 'pie' | 'bar')}
              className="appearance-none bg-white border border-gray-300 text-gray-700 py-1 px-3 pr-8 rounded leading-tight focus:outline-none focus:ring-red-500 focus:border-red-500 text-sm"
            >
              <option value="pie">Pie Chart</option>
              <option value="bar">Bar Chart</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Statistics panel */}
      {showDetails && stats && (
        <div className="bg-red-50 border border-red-100 rounded-lg p-3 mb-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Total Transaksi</p>
              <p className="text-lg font-medium">{stats.total}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Jumlah Metode</p>
              <p className="text-lg font-medium">{stats.methodCount}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Metode Terpopuler</p>
              <p className="text-lg font-medium flex items-center">
                <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: stats.mostUsed.color }}></span>
                {stats.mostUsed.name} ({formatPercentage(stats.mostUsed.percentage)})
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Metode Terendah</p>
              <p className="text-lg font-medium flex items-center">
                <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: stats.leastUsed.color }}></span>
                {stats.leastUsed.name} ({formatPercentage(stats.leastUsed.percentage)})
              </p>
            </div>
          </div>
        </div>
      )}
      
      {isLoading ? (
        <div className="flex justify-center items-center py-16">
          <FaSpinner className="text-red-600 text-3xl animate-spin mr-3" />
          <p className="text-gray-600">Memuat data metode pembayaran...</p>
        </div>
      ) : chartData.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          Belum ada data transaksi tersedia
        </div>
      ) : (
        <div className="h-72">
          <ClientOnlyChart height={300}>
            <ResponsiveContainer width="100%" height="100%" ref={chartRef}>
              {viewType === 'pie' ? (
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    outerRadius={80}
                    innerRadius={40}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percentage }) => `${name}: ${formatPercentage(percentage)}`}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={customTooltip} />
                  <Legend 
                    layout="vertical" 
                    verticalAlign="middle" 
                    align="right"
                    formatter={(value, entry, index) => {
                      // @ts-ignore
                      const { percentage } = entry.payload;
                      return (
                        <span className="text-xs">
                          {value} ({formatPercentage(percentage)})
                        </span>
                      );
                    }}
                  />
                </PieChart>
              ) : (
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    tick={{ fontSize: 12 }}
                    width={80}
                  />
                  <Tooltip content={customTooltip} />
                  <Legend />
                  <Bar
                    dataKey="value"
                    name="Jumlah Transaksi"
                    fill="#ef4444"
                    radius={[0, 4, 4, 0]}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </ClientOnlyChart>
        </div>
      )}
      
      {/* Payment method table */}
      {!isLoading && chartData.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Metode Pembayaran
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Jumlah
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Persentase
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {chartData.map((item, index) => (
                <tr key={item.key} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-2 whitespace-nowrap">
                    <div className="flex items-center">
                      <span
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: item.color }}
                      ></span>
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                    {item.value}
                  </td>
                  <td className="px-6 py-2 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="text-sm text-gray-900 mr-2">
                        {formatPercentage(item.percentage)}
                      </div>
                      <div className="w-24 bg-gray-200 rounded-full h-2.5">
                        <div 
                          className="h-2.5 rounded-full" 
                          style={{ 
                            width: `${item.percentage}%`,
                            backgroundColor: item.color
                          }}
                        ></div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PaymentMethodDistribution;
