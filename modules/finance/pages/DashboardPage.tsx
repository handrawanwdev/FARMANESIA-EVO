import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowUpCircle, 
  ArrowDownCircle, 
  DollarSign, 
  RefreshCw,
  TrendingUp,
  TrendingDown,
  BarChart2,
  Calendar as CalendarIcon,
  Filter,
  Download,
  PlusCircle,
  MinusCircle,
  ArrowLeftRight,
  FileText,
  CreditCard,
  Wallet,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
  Activity,
  AlertCircle
} from 'lucide-react';
import { FinancialData } from '../types';
import financeService from '../services/financeService';
import PieChart from '../components/charts/PieChart';

// Mock data for charts (will be replaced with real data)
const generateMockChartData = () => {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];
  
  return {
    labels: months.slice(0, new Date().getMonth() + 1),
    income: Array.from({ length: new Date().getMonth() + 1 }, () => 
      Math.floor(Math.random() * 10000000) + 5000000
    ),
    expenses: Array.from({ length: new Date().getMonth() + 1 }, () => 
      Math.floor(Math.random() * 8000000) + 2000000
    ),
  };
};

// Mock recent transactions
const mockRecentTransactions = [
  { 
    id: '1', 
    date: new Date(), 
    description: 'Penjualan Obat', 
    amount: 2500000, 
    type: 'income', 
    status: 'completed',
    category: 'Penjualan',
    paymentMethod: 'Tunai'
  },
  { 
    id: '2', 
    date: new Date(), 
    description: 'Pembelian Stok', 
    amount: 5000000, 
    type: 'expense', 
    status: 'completed',
    category: 'Pembelian',
    paymentMethod: 'Transfer Bank'
  },
  { 
    id: '3', 
    date: new Date(), 
    description: 'Gaji Karyawan', 
    amount: 12000000, 
    type: 'expense', 
    status: 'completed',
    category: 'Gaji',
    paymentMethod: 'Transfer Bank'
  },
  { 
    id: '4', 
    date: new Date(), 
    description: 'Pendapatan Layanan', 
    amount: 3500000, 
    type: 'income', 
    status: 'completed',
    category: 'Layanan',
    paymentMethod: 'Kartu Kredit'
  },
];

// Mock expense categories data
const expenseCategories = [
  { name: 'Pembelian Stok', value: 4500000, color: '#FF6B6B' },
  { name: 'Gaji Karyawan', value: 12000000, color: '#4ECDC4' },
  { name: 'Sewa Tempat', value: 5000000, color: '#45B7D1' },
  { name: 'Listrik & Air', value: 1500000, color: '#96CEB4' },
  { name: 'Lain-lain', value: 2000000, color: '#FFEEAD' },
];

// Mock income categories data
const incomeCategories = [
  { name: 'Penjualan Obat', value: 8000000, color: '#4CAF50' },
  { name: 'Layanan Kesehatan', value: 3500000, color: '#8BC34A' },
  { name: 'Konsultasi', value: 2500000, color: '#CDDC39' },
  { name: 'Lain-lain', value: 1000000, color: '#FFC107' },
];

const DashboardPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState('month');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Fetch financial summary
  const { data: financialData, isLoading, error, refetch } = useQuery<FinancialData>(
    ['financialSummary', timeRange],
    () => financeService.getFinancialSummary({ period: timeRange }),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      keepPreviousData: true,
    }
  );

  // Generate chart data
  const chartData = generateMockChartData();
  
  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate percentage change (mock function)
  const calculatePercentageChange = (current: number, previous: number) => {
    if (previous === 0) return 100;
    return ((current - previous) / previous) * 100;
  };

  // Mock previous period data
  const previousPeriodData = {
    income: financialData ? financialData.totalIncome * 0.85 : 0,
    expenses: financialData ? financialData.totalExpenses * 0.9 : 0,
    profit: financialData ? (financialData.totalIncome - financialData.totalExpenses) * 0.88 : 0,
  };

  // Calculate cash flow data
  const cashFlowData = {
    income: financialData?.totalIncome || 0,
    expenses: financialData?.totalExpenses || 0,
    net: (financialData?.totalIncome || 0) - (financialData?.totalExpenses || 0)
  };

  // Get status color based on value
  const getStatusColor = (value: number) => {
    if (value > 0) return 'text-green-600';
    if (value < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  // Get status icon based on value
  const getStatusIcon = (value: number) => {
    if (value > 0) return <TrendingUp className="h-4 w-4" />;
    if (value < 0) return <TrendingDown className="h-4 w-4" />;
    return <Activity className="h-4 w-4" />;
  };

  // Handle time range change
  const handleTimeRangeChange = (value: string) => {
    setTimeRange(value);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard Keuangan</h1>
          <p className="text-muted-foreground">
            Ringkasan kinerja keuangan Anda
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="ml-auto h-9"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Segarkan
          </Button>
          <div className="inline-flex items-center rounded-md bg-muted p-1">
            {['day', 'week', 'month', 'year'].map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? 'default' : 'ghost'}
                size="sm"
                className={`h-8 px-3 text-xs ${
                  timeRange === range
                    ? 'bg-white shadow-sm text-primary hover:bg-white/90'
                    : 'bg-transparent hover:bg-transparent'
                }`}
                onClick={() => handleTimeRangeChange(range)}
              >
                {range === 'day' && 'Hari Ini'}
                {range === 'week' && 'Minggu Ini'}
                {range === 'month' && 'Bulan Ini'}
                {range === 'year' && 'Tahun Ini'}
              </Button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="h-9">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button variant="outline" size="sm" className="h-9">
            <Download className="mr-2 h-4 w-4" />
            Ekspor
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total Pendapatan */}
        <Card className="border-red-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Pendapatan
            </CardTitle>
            <div className="p-1.5 rounded-full bg-green-100 text-green-600">
              <ArrowUpCircle className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(financialData?.totalIncome || 0)}
                </div>
                <div className="text-xs text-muted-foreground flex items-center mt-1">
                  <span className="text-green-600 flex items-center">
                    {getStatusIcon(calculatePercentageChange(
                      financialData?.totalIncome || 0, 
                      previousPeriodData.income
                    ))}
                    <span className="ml-1">
                      {Math.abs(calculatePercentageChange(
                        financialData?.totalIncome || 0, 
                        previousPeriodData.income
                      )).toFixed(1)}%
                    </span>
                  </span>
                  <span className="ml-1">dari periode sebelumnya</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Total Pengeluaran */}
        <Card className="border-red-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Pengeluarans
            </CardTitle>
            <div className="p-1.5 rounded-full bg-red-100 text-red-600">
              <ArrowDownCircle className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <>
                <div className="text-2xl font-bold text-red-600">
                  {formatCurrency(financialData?.totalExpenses || 0)}
                </div>
                <div className="text-xs text-muted-foreground flex items-center mt-1">
                  <span className={calculatePercentageChange(
                    financialData?.totalExpenses || 0, 
                    previousPeriodData.expenses
                  ) <= 0 ? 'text-green-600' : 'text-red-600'}>
                    {getStatusIcon(calculatePercentageChange(
                      financialData?.totalExpenses || 0, 
                      previousPeriodData.expenses
                    ))}
                    <span className="ml-1">
                      {Math.abs(calculatePercentageChange(
                        financialData?.totalExpenses || 0, 
                        previousPeriodData.expenses
                      )).toFixed(1)}%
                    </span>
                  </span>
                  <span className="ml-1">
                    {calculatePercentageChange(
                      financialData?.totalExpenses || 0, 
                      previousPeriodData.expenses
                    ) <= 0 ? 'lebih rendah' : 'lebih tinggi'} dari periode sebelumnya
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Laba Bersih */}
        <Card className="border-red-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Laba Bersih
            </CardTitle>
            <div className="p-1.5 rounded-full bg-amber-100 text-amber-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <>
                <div className={`text-2xl font-bold ${
                  (financialData?.netProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(financialData?.netProfit || 0)}
                </div>
                <div className="text-xs text-muted-foreground flex items-center mt-1">
                  <span className={getStatusColor(calculatePercentageChange(
                    financialData?.netProfit || 0, 
                    previousPeriodData.profit
                  ))}>
                    {getStatusIcon(calculatePercentageChange(
                      financialData?.netProfit || 0, 
                      previousPeriodData.profit
                    ))}
                    <span className="ml-1">
                      {Math.abs(calculatePercentageChange(
                        financialData?.netProfit || 0, 
                        previousPeriodData.profit
                      )).toFixed(1)}%
                    </span>
                  </span>
                  <span className="ml-1">
                    {calculatePercentageChange(
                      financialData?.netProfit || 0, 
                      previousPeriodData.profit
                    ) >= 0 ? 'kenaikan' : 'penurunan'} dari periode sebelumnya
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Kas & Bank */}
        <Card className="border-red-100">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Kas & Bank
            </CardTitle>
            <div className="p-1.5 rounded-full bg-blue-100 text-blue-600">
              <Wallet className="h-5 w-5" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <>
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(financialData?.cashOnHand || 0)}
                </div>
                <div className="text-xs text-muted-foreground">
                  Tersedia saat ini
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts & Tables */}
      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
        {/* Income vs Expenses Chart */}
        <Card className="lg:col-span-2 border-red-100">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Pendapatan vs Pengeluaran</CardTitle>
                <CardDescription>
                  Perbandingan pendapatan dan pengeluaran {timeRange === 'day' ? 'hari ini' : 
                  timeRange === 'week' ? 'minggu ini' : 
                  timeRange === 'month' ? 'bulan ini' : 'tahun ini'}
                </CardDescription>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <div className="h-3 w-3 rounded-full bg-green-500 mr-1"></div>
                  <span className="text-xs">Pendapatan</span>
                </div>
                <div className="flex items-center">
                  <div className="h-3 w-3 rounded-full bg-red-500 mr-1"></div>
                  <span className="text-xs">Pengeluaran</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pl-2">
            <div className="h-[300px]">
              <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-md">
                <BarChart2Icon className="h-12 w-12 text-gray-400" />
                <span className="ml-2 text-gray-500">Grafik Pendapatan vs Pengeluaran</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Expense Categories */}
        <Card className="border-red-100">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Kategori Pengeluaran</CardTitle>
                <CardDescription>
                  Distribusi pengeluaran berdasarkan kategori
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-primary">
                Lihat Detail
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center">
              <div className="w-full max-w-[200px] h-[200px] mb-4">
                <PieChart data={expenseCategories} />
              </div>
              <div className="w-full space-y-3">
                {expenseCategories.map((category, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="text-sm">{category.name}</span>
                    </div>
                    <span className="text-sm font-medium">
                      {formatCurrency(category.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="border-red-100">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transaksi Terbaru</CardTitle>
              <CardDescription>
                Daftar transaksi {timeRange === 'day' ? 'hari ini' : 
                timeRange === 'week' ? 'minggu ini' : 
                timeRange === 'month' ? 'bulan ini' : 'tahun ini'}
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-primary">
              Lihat Semua
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockRecentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className={`p-2 rounded-full ${
                  transaction.type === 'income' 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}>
                  {transaction.type === 'income' ? (
                    <ArrowUpCircle className="h-5 w-5" />
                  ) : (
                    <ArrowDownCircle className="h-5 w-5" />
                  )}
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium">
                    {transaction.description}
                  </p>
                  <div className="flex items-center text-xs text-muted-foreground mt-1">
                    <span>{transaction.category}</span>
                    <span className="mx-2">•</span>
                    <span>{transaction.paymentMethod}</span>
                    <span className="mx-2">•</span>
                    <span>{format(new Date(transaction.date), 'dd MMM yyyy HH:mm', { locale: id })}</span>
                  </div>
                </div>
                <div className={`text-sm font-medium ${
                  transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {transaction.type === 'expense' ? '-' : ''}
                  {formatCurrency(transaction.amount)}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bottom Section */}
      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
        {/* Cash Flow */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle>Arus Kas</CardTitle>
            <CardDescription>Ringkasan arus kas bulan ini</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-green-100 text-green-600 mr-3">
                    <ArrowUpCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Pemasukan</p>
                    <p className="text-xs text-muted-foreground">Total pendapatan</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-green-600">
                    {formatCurrency(cashFlowData.income)}
                  </p>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-red-100 text-red-600 mr-3">
                    <ArrowDownCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Pengeluaran</p>
                    <p className="text-xs text-muted-foreground">Total biaya</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-red-600">
                    -{formatCurrency(cashFlowData.expenses)}
                  </p>
                </div>
              </div>
              
              <div className="border-t pt-4 mt-2">
                <div className="flex justify-between items-center">
                  <p className="font-medium">Saldo Bersih</p>
                  <p className={`font-bold text-lg ${
                    cashFlowData.net >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(cashFlowData.net)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Income Categories */}
        <Card className="border-red-100">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Kategori Pendapatan</CardTitle>
                <CardDescription>
                  Distribusi pendapatan berdasarkan kategori
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-primary">
                Lihat Detail
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {incomeCategories.map((category, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{category.name}</span>
                    <span className="text-sm font-medium">
                      {formatCurrency(category.value)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full" 
                      style={{
                        width: `${(category.value / incomeCategories.reduce((sum, item) => sum + item.value, 0)) * 100}%`,
                        backgroundColor: category.color
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-red-100">
          <CardHeader>
            <CardTitle>Aksi Cepat</CardTitle>
            <CardDescription>Kelola keuangan Anda</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button 
              variant="outline" 
              className="w-full justify-start bg-green-50 hover:bg-green-100 border-green-200 text-green-700"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Catat Pemasukan
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start bg-red-50 hover:bg-red-100 border-red-200 text-red-700"
            >
              <MinusCircle className="mr-2 h-4 w-4" />
              Catat Pengeluaran
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-700"
            >
              <ArrowLeftRight className="mr-2 h-4 w-4" />
              Buat Transfer
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-700"
            >
              <FileText className="mr-2 h-4 w-4" />
              Buat Faktur
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-700"
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Bayar Tagihan
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Alerts & Notifications */}
      <Card className="border-yellow-100 bg-yellow-50">
        <CardHeader className="pb-3">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
            <CardTitle className="text-yellow-800">Peringatan & Notifikasi</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-start p-3 bg-white rounded-lg border border-yellow-200">
              <div className="flex-shrink-0 mt-0.5">
                <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-yellow-800">Pembayaran Jatuh Tempo</p>
                <p className="text-xs text-yellow-700">Anda memiliki 3 tagihan yang akan jatuh tempo dalam 3 hari</p>
              </div>
            </div>
            <div className="flex items-start p-3 bg-white rounded-lg border border-blue-200">
              <div className="flex-shrink-0 mt-0.5">
                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-800">Pembaruan Sistem</p>
                <p className="text-xs text-blue-700">Versi terbaru dari aplikasi tersedia</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
