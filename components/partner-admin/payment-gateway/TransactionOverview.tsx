import React, { useState, useEffect, useRef } from 'react';
import { FaCalendarAlt, FaSpinner, FaExclamationTriangle, FaFileDownload, FaInfoCircle } from 'react-icons/fa';
import { getXenditTransactions, XenditTransaction, formatCurrency } from '../../../services/xendit-service';
import ClientOnlyChart from '@/components/common/ClientOnlyChart';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, LineChart, Line, ReferenceLine
} from 'recharts';

interface GroupedTransactions {
  dates: string[];
  amounts: number[];
  counts: number[];
}

// Mock data untuk fallback sesuai dengan "Data Mock First" pattern
const mockTransactionData: GroupedTransactions = {
  dates: ['2025-05-01', '2025-05-02', '2025-05-03', '2025-05-04', '2025-05-05', '2025-05-06', '2025-05-07'],
  amounts: [1250000, 980000, 1650000, 750000, 1450000, 1320000, 1580000],
  counts: [12, 8, 15, 7, 13, 11, 14]
};

const TransactionOverview: React.FC = () => {
  const [transactionData, setTransactionData] = useState<GroupedTransactions>(mockTransactionData);
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [chartType, setChartType] = useState<'bar' | 'line' | 'area'>('area');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDetailsPanel, setShowDetailsPanel] = useState(false);
  const chartRef = useRef<any>(null);

  // Fetch transaction data from the API
  useEffect(() => {
    const fetchTransactionData = async () => {
      setIsLoading(true);
      try {
        const transactions = await getXenditTransactions();
        const groupedData = groupTransactionsByDate(transactions, timeframe);
        setTransactionData(groupedData);
        setError(null);
      } catch (err) {
        console.error('Error fetching transaction data:', err);
        setError('Gagal memuat data transaksi.');
        // Use mock data if API fails (Data Mock First pattern)
        setTransactionData(mockTransactionData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactionData();
  }, [timeframe]);

  // Group transactions by date based on selected timeframe
  const groupTransactionsByDate = (
    transactions: XenditTransaction[],
    timeframe: 'daily' | 'weekly' | 'monthly'
  ): GroupedTransactions => {
    // Create a map to store transactions grouped by date
    const groupedByDate = new Map<string, { amount: number; count: number }>();
    
    // Process each transaction
    transactions.forEach(transaction => {
      // Format the date based on the selected timeframe
      const date = new Date(transaction.created_at);
      let dateKey = '';
      
      if (timeframe === 'daily') {
        dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
      } else if (timeframe === 'weekly') {
        // Get the week start date (Sunday)
        const day = date.getDay();
        const diff = date.getDate() - day;
        const weekStart = new Date(date);
        weekStart.setDate(diff);
        dateKey = weekStart.toISOString().split('T')[0];
      } else if (timeframe === 'monthly') {
        dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }
      
      // Update the grouped data
      if (groupedByDate.has(dateKey)) {
        const data = groupedByDate.get(dateKey)!;
        data.amount += transaction.amount;
        data.count += 1;
      } else {
        groupedByDate.set(dateKey, {
          amount: transaction.amount,
          count: 1
        });
      }
    });
    
    // Sort dates chronologically
    const sortedDates = Array.from(groupedByDate.keys()).sort();
    
    // Transform the map into arrays for the chart
    const amounts = sortedDates.map(date => groupedByDate.get(date)!.amount);
    const counts = sortedDates.map(date => groupedByDate.get(date)!.count);
    
    // Format the dates for display
    const formattedDates = sortedDates.map(date => {
      if (timeframe === 'daily') {
        return new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      } else if (timeframe === 'weekly') {
        const weekStart = new Date(date);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        return `${weekStart.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${weekEnd.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`;
      } else {
        return new Date(date).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
      }
    });
    
    return {
      dates: formattedDates,
      amounts,
      counts
    };
  };

  // Prepare data for the chart
  const prepareChartData = () => {
    return transactionData.dates.map((date, index) => ({
      date,
      amount: transactionData.amounts[index],
      count: transactionData.counts[index],
      formattedAmount: formatCurrency(transactionData.amounts[index])
    }));
  };

  // Export chart data as CSV
  const exportCSV = () => {
    const data = prepareChartData();
    const csvContent = [
      ['Tanggal', 'Jumlah Transaksi', 'Total (Rp)'],
      ...data.map(item => [item.date, item.count, item.amount])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `transaksi_xendit_${timeframe}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Custom tooltip for the chart
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-red-200 shadow-md rounded">
          <p className="font-medium text-gray-800">{label}</p>
          <p className="text-red-600">{`Total: ${formatCurrency(payload[0].value)}`}</p>
          <p className="text-gray-700">{`Jumlah Transaksi: ${payload[1]?.value || 0}`}</p>
        </div>
      );
    }
    return null;
  };

  // Calculate statistics
  const getStatistics = () => {
    const amounts = transactionData.amounts;
    const counts = transactionData.counts;
    
    if (amounts.length === 0) return null;
    
    const totalAmount = amounts.reduce((a, b) => a + b, 0);
    const totalCount = counts.reduce((a, b) => a + b, 0);
    const avgAmount = totalAmount / totalCount;
    const maxAmount = Math.max(...amounts);
    const maxAmountIndex = amounts.indexOf(maxAmount);
    const maxDate = transactionData.dates[maxAmountIndex];
    
    // Calculate trend (compared to previous period)
    const lastIndex = amounts.length - 1;
    const currentAmount = amounts[lastIndex];
    const previousAmount = lastIndex > 0 ? amounts[lastIndex - 1] : 0;
    const trend = previousAmount === 0 ? 0 : ((currentAmount - previousAmount) / previousAmount) * 100;
    
    return {
      totalAmount,
      totalCount,
      avgAmount,
      maxAmount,
      maxDate,
      trend
    };
  };

  const stats = getStatistics();
  const chartData = prepareChartData();

  // Card with error state
  if (error && !isLoading) {
    return (
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
        <h2 className="text-lg font-semibold mb-4">Ringkasan Transaksi</h2>
        <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded relative flex items-center">
          <FaExclamationTriangle className="mr-2" />
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-red-100 shadow-sm p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Ringkasan Transaksi</h2>
        
        <div className="flex space-x-2">
          {/* Toggle details panel */}
          <button 
            onClick={() => setShowDetailsPanel(!showDetailsPanel)} 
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
          
          {/* Timeframe selector */}
          <div className="relative inline-block">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as 'daily' | 'weekly' | 'monthly')}
              className="appearance-none bg-white border border-gray-300 text-gray-700 py-1 px-3 pr-8 rounded leading-tight focus:outline-none focus:ring-red-500 focus:border-red-500 text-sm"
            >
              <option value="daily">Harian</option>
              <option value="weekly">Mingguan</option>
              <option value="monthly">Bulanan</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <FaCalendarAlt className="text-gray-400" />
            </div>
          </div>
          
          {/* Chart type selector */}
          <div className="relative inline-block">
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value as 'bar' | 'line' | 'area')}
              className="appearance-none bg-white border border-gray-300 text-gray-700 py-1 px-3 pr-8 rounded leading-tight focus:outline-none focus:ring-red-500 focus:border-red-500 text-sm"
            >
              <option value="area">Area Chart</option>
              <option value="line">Line Chart</option>
              <option value="bar">Bar Chart</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Statistics panel */}
      {showDetailsPanel && stats && (
        <div className="bg-red-50 border border-red-100 rounded-lg p-3 mb-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-500">Total Transaksi</p>
            <p className="text-lg font-medium">{formatCurrency(stats.totalAmount)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Jumlah Transaksi</p>
            <p className="text-lg font-medium">{stats.totalCount}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Rata-rata per Transaksi</p>
            <p className="text-lg font-medium">{formatCurrency(stats.avgAmount)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Tren vs Periode Sebelumnya</p>
            <p className={`text-lg font-medium ${stats.trend > 0 ? 'text-green-600' : stats.trend < 0 ? 'text-red-600' : 'text-gray-600'}`}>
              {stats.trend > 0 ? '+' : ''}{stats.trend.toFixed(1)}%
            </p>
          </div>
        </div>
      )}
      
      {isLoading ? (
        <div className="flex justify-center items-center py-16">
          <FaSpinner className="text-red-600 text-3xl animate-spin mr-3" />
          <p className="text-gray-600">Memuat data transaksi...</p>
        </div>
      ) : chartData.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          Belum ada data transaksi tersedia
        </div>
      ) : (
        <div className="h-72">
          <ClientOnlyChart height={300}>
            <ResponsiveContainer width="100%" height="100%" ref={chartRef}>
              {chartType === 'bar' ? (
                <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis 
                    yAxisId="left" 
                    tickFormatter={(value) => `Rp ${(value / 1000000).toFixed(1)}jt`}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    dataKey="count"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar 
                    yAxisId="left" 
                    dataKey="amount" 
                    name="Total (Rp)" 
                    fill="#ef4444" 
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar 
                    yAxisId="right" 
                    dataKey="count" 
                    name="Jumlah Transaksi" 
                    fill="#f97316" 
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              ) : chartType === 'line' ? (
                <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis 
                    yAxisId="left" 
                    tickFormatter={(value) => `Rp ${(value / 1000000).toFixed(1)}jt`}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    dataKey="count"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line 
                    yAxisId="left" 
                    type="monotone" 
                    dataKey="amount" 
                    name="Total (Rp)" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#ef4444" }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="count" 
                    name="Jumlah Transaksi" 
                    stroke="#f97316" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#f97316" }}
                    activeDot={{ r: 6 }}
                  />
                  {stats && (
                    <ReferenceLine 
                      y={stats.avgAmount} 
                      yAxisId="left" 
                      label="Rata-rata" 
                      stroke="#9f1239" 
                      strokeDasharray="3 3" 
                    />
                  )}
                </LineChart>
              ) : (
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis 
                    yAxisId="left" 
                    tickFormatter={(value) => `Rp ${(value / 1000000).toFixed(1)}jt`}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    dataKey="count"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area 
                    yAxisId="left" 
                    type="monotone" 
                    dataKey="amount" 
                    name="Total (Rp)" 
                    stroke="#ef4444" 
                    fillOpacity={1} 
                    fill="url(#colorAmount)" 
                  />
                  <Area 
                    yAxisId="right" 
                    type="monotone" 
                    dataKey="count" 
                    name="Jumlah Transaksi" 
                    stroke="#f97316" 
                    fillOpacity={1} 
                    fill="url(#colorCount)" 
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </ClientOnlyChart>
        </div>
      )}
    </div>
  );
};

export default TransactionOverview;
