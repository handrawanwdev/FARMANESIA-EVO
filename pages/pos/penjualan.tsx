import React, { useState, useEffect, useRef } from 'react';
import PosLayout from "@/components/layouts/pos-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { useToast } from '@/components/ui/use-toast';
import { 
  FaCalendarAlt, FaDownload, FaFilter, FaPrint, FaSearch, FaSort, 
  FaSortDown, FaSortUp, FaArrowUp, FaArrowDown, FaReceipt, 
  FaChartLine, FaChartBar, FaChartPie, FaMoneyBillWave, FaShoppingBag,
  FaExclamationTriangle, FaCheckCircle, FaTable, FaCashRegister, FaBoxes,
  FaUserFriends, FaClock, FaMoneyBill, FaCalendarWeek, FaChevronLeft, FaChevronRight
} from 'react-icons/fa';
import ClientOnly from '@/components/common/client-only';
import { formatRupiah } from '@/lib/formatter';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  LineChart, Line, CartesianGrid, XAxis, YAxis, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import ClientOnlyRecharts from '@/components/charts/client-only-recharts';

// Interface for transaction data
interface Transaction {
  id: string;
  date: string;
  customer: string;
  total: number;
  paymentMethod: string;
  status: 'completed' | 'pending' | 'cancelled';
  items: number;
}

const PenjualanPage: React.FC = () => {
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);
  
  // Basic state variables
  const [period, setPeriod] = useState('week');
  const [sortField, setSortField] = useState<string | null>("date");
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc' | null>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isMounted, setIsMounted] = useState(false);
  
  // Filter dialog state
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [moduleFilters, setModuleFilters] = useState({
    kasir: true,
    inventory: true,
    finance: true,
    schedule: true,
    employees: true
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('all');

  // Export state
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('excel');
  const [isExporting, setIsExporting] = useState(false);
  
  // Print state
  const [isPrinting, setIsPrinting] = useState(false);
  
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Sample data for the chart
  const chartData = {
    week: {
      series: [{
        name: 'Penjualan',
        data: [3100000, 4200000, 3800000, 5000000, 4700000, 6200000, 5800000]
      }],
      categories: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
    },
    month: {
      series: [{
        name: 'Penjualan',
        data: [12000000, 15000000, 18000000, 16000000]
      }],
      categories: ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4']
    },
    year: {
      series: [{
        name: 'Penjualan',
        data: [45000000, 52000000, 48000000, 60000000, 56000000, 70000000, 
               68000000, 72000000, 65000000, 80000000, 75000000, 85000000]
      }],
      categories: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
    }
  };

  // Format chart data for Recharts
  const formatChartData = () => {
    const categories = chartData[period as keyof typeof chartData].categories;
    const series = chartData[period as keyof typeof chartData].series[0].data;
    
    return categories.map((category, index) => ({
      name: category,
      penjualan: series[index]
    }));
  };

  // Sample transaction data
  const transactions: Transaction[] = [
    { id: 'TRX-001', date: '2025-03-23', customer: 'Budi Santoso', total: 450000, paymentMethod: 'Cash', status: 'completed', items: 5 },
    { id: 'TRX-002', date: '2025-03-23', customer: 'Siti Nurhayati', total: 780000, paymentMethod: 'Credit Card', status: 'completed', items: 3 },
    { id: 'TRX-003', date: '2025-03-22', customer: 'Joko Widodo', total: 320000, paymentMethod: 'QRIS', status: 'completed', items: 2 },
    { id: 'TRX-004', date: '2025-03-22', customer: 'Dewi Lestari', total: 560000, paymentMethod: 'Cash', status: 'completed', items: 4 },
    { id: 'TRX-005', date: '2025-03-21', customer: 'Agus Setiawan', total: 890000, paymentMethod: 'Debit Card', status: 'completed', items: 7 },
    { id: 'TRX-006', date: '2025-03-21', customer: 'Rina Marlina', total: 230000, paymentMethod: 'Cash', status: 'completed', items: 2 },
    { id: 'TRX-007', date: '2025-03-20', customer: 'Hendra Wijaya', total: 670000, paymentMethod: 'Credit Card', status: 'completed', items: 5 },
    { id: 'TRX-008', date: '2025-03-20', customer: 'Maya Sari', total: 420000, paymentMethod: 'QRIS', status: 'completed', items: 3 },
    { id: 'TRX-009', date: '2025-03-19', customer: 'Doni Kusuma', total: 950000, paymentMethod: 'Cash', status: 'completed', items: 8 },
    { id: 'TRX-010', date: '2025-03-19', customer: 'Lina Anggraini', total: 380000, paymentMethod: 'Debit Card', status: 'completed', items: 4 },
    { id: 'TRX-011', date: '2025-03-18', customer: 'Rudi Hartono', total: 720000, paymentMethod: 'Cash', status: 'completed', items: 6 },
    { id: 'TRX-012', date: '2025-03-18', customer: 'Nina Safitri', total: 290000, paymentMethod: 'Credit Card', status: 'completed', items: 2 },
  ];

  // Sample data for comparison tables
  const comparisonData = {
    ytd: {
      currentYear: 850000000,
      previousYear: 720000000,
      percentageChange: 18.05
    },
    mtd: {
      currentMonth: 85000000,
      previousMonth: 78000000,
      percentageChange: 8.97
    }
  };

  // Sample data for top products
  const topProducts = [
    { id: 1, name: 'Paracetamol 500mg', quantity: 1250, revenue: 18750000, percentageOfTotal: 12.5 },
    { id: 2, name: 'Amoxicillin 500mg', quantity: 980, revenue: 14700000, percentageOfTotal: 9.8 },
    { id: 3, name: 'Vitamin C 1000mg', quantity: 850, revenue: 12750000, percentageOfTotal: 8.5 },
    { id: 4, name: 'Antasida Tablet', quantity: 760, revenue: 11400000, percentageOfTotal: 7.6 },
    { id: 5, name: 'Cetirizine 10mg', quantity: 720, revenue: 10800000, percentageOfTotal: 7.2 },
    { id: 6, name: 'Dexamethasone 0.5mg', quantity: 680, revenue: 10200000, percentageOfTotal: 6.8 },
    { id: 7, name: 'Omeprazole 20mg', quantity: 650, revenue: 9750000, percentageOfTotal: 6.5 },
    { id: 8, name: 'Simvastatin 20mg', quantity: 620, revenue: 9300000, percentageOfTotal: 6.2 },
    { id: 9, name: 'Metformin 500mg', quantity: 580, revenue: 8700000, percentageOfTotal: 5.8 },
    { id: 10, name: 'Amlodipine 10mg', quantity: 540, revenue: 8100000, percentageOfTotal: 5.4 },
  ];

  // Filter and sort transactions
  const filteredTransactions = transactions
    .filter(transaction => 
      transaction.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (!sortField) return 0;
      
      const direction = sortDirection === 'asc' ? 1 : -1;
      
      switch(sortField) {
        case 'date':
          return direction * (new Date(a.date).getTime() - new Date(b.date).getTime());
        case 'total':
          return direction * (a.total - b.total);
        case 'customer':
          return direction * a.customer.localeCompare(b.customer);
        case 'items':
          return direction * (a.items - b.items);
        default:
          return 0;
      }
    });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  // Handle sort
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : sortDirection === 'desc' ? null : 'asc');
      if (sortDirection === null) {
        setSortField(null);
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Get sort icon
  const getSortIcon = (field: string) => {
    if (sortField !== field) return <FaSort className="ml-1 h-3 w-3 text-gray-400" />;
    if (sortDirection === 'asc') return <FaSortUp className="ml-1 h-3 w-3 text-red-500" />;
    if (sortDirection === 'desc') return <FaSortDown className="ml-1 h-3 w-3 text-red-500" />;
    return <FaSort className="ml-1 h-3 w-3 text-gray-400" />;
  };

  // Filter states for product table
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [customerFilter, setCustomerFilter] = useState('all');
  const [productSortField, setProductSortField] = useState<string | null>("revenue");
  const [productSortDirection, setProductSortDirection] = useState<'asc' | 'desc' | null>('desc');
  
  // Mock product categories and customer segments for filters
  const productCategories = [
    { id: 'all', name: 'Semua Kategori' },
    { id: 'obatBebas', name: 'Obat Bebas' },
    { id: 'obatResep', name: 'Obat Resep' },
    { id: 'vitamin', name: 'Vitamin & Suplemen' },
    { id: 'perawatan', name: 'Perawatan Tubuh' },
    { id: 'alatKesehatan', name: 'Alat Kesehatan' },
  ];
  
  const customerSegments = [
    { id: 'all', name: 'Semua Segmen' },
    { id: 'reguler', name: 'Pelanggan Reguler' },
    { id: 'bpjs', name: 'Pasien BPJS' },
    { id: 'lansia', name: 'Lansia' },
    { id: 'baru', name: 'Pelanggan Baru' },
  ];
  
  // Handle product sort
  const handleProductSort = (field: string) => {
    if (productSortField === field) {
      setProductSortDirection(productSortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setProductSortField(field);
      setProductSortDirection('desc');
    }
  };
  
  // Get sort icon for product table
  const getProductSortIcon = (field: string) => {
    if (productSortField !== field) return <FaSort className="ml-1 h-3 w-3 text-white/70" />;
    if (productSortDirection === 'asc') return <FaSortUp className="ml-1 h-3 w-3 text-white" />;
    return <FaSortDown className="ml-1 h-3 w-3 text-white" />;
  };
  
  // Filter and sort products
  // Print functionality
  const handlePrint = () => {
    setIsPrinting(true);
    toast({
      title: "Menyiapkan dokumen",
      description: "Laporan sedang disiapkan untuk dicetak",
    });
    
    setTimeout(() => {
      if (printRef.current) {
        try {
          const originalContents = document.body.innerHTML;
          const printContents = printRef.current.innerHTML;
          
          document.body.innerHTML = `
            <div style="padding: 20px;">
              <h1 style="text-align: center; margin-bottom: 20px;">Laporan Penjualan</h1>
              <p style="text-align: center; margin-bottom: 30px;">
                ${dateRange?.from && dateRange?.to ? 
                  `Periode: ${format(dateRange.from, 'dd/MM/yyyy')} - ${format(dateRange.to, 'dd/MM/yyyy')}` : 
                  'Semua Periode'}
              </p>
              ${printContents}
              <div style="margin-top: 50px; display: flex; justify-content: space-between;">
                <div>
                  <p>Dicetak pada: ${format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
                </div>
                <div>
                  <p>Dicetak oleh: Admin</p>
                </div>
              </div>
            </div>
          `;
          
          window.print();
          document.body.innerHTML = originalContents;
          setIsPrinting(false);
          
          toast({
            title: "Berhasil",
            description: "Dokumen dicetak dengan sukses",
            variant: "default",
          });
        } catch (error) {
          console.error('Print error:', error);
          setIsPrinting(false);
          
          toast({
            title: "Gagal Mencetak",
            description: "Terjadi kesalahan saat mencetak dokumen",
            variant: "destructive",
          });
        }
      }
    }, 1000);
  };
  
  // Export functionality
  const handleExport = () => {
    setIsExporting(true);
    
    toast({
      title: "Memproses Data",
      description: `Menyiapkan data untuk di-export ke format ${exportFormat.toUpperCase()}`,
    });
    
    // Simulate API call to export data
    setTimeout(() => {
      setIsExporting(false);
      setExportDialogOpen(false);
      
      // This would be an actual API call in production
      const modules = [];
      if (moduleFilters.kasir) modules.push('kasir');
      if (moduleFilters.inventory) modules.push('inventory');
      if (moduleFilters.finance) modules.push('finance');
      if (moduleFilters.schedule) modules.push('schedule');
      if (moduleFilters.employees) modules.push('employees');
      
      toast({
        title: "Export Berhasil",
        description: `Data ${modules.join(', ')} berhasil di-export dalam format ${exportFormat.toUpperCase()}`,
        variant: "default",
      });
      
      // In a real implementation, this would trigger a file download
      const link = document.createElement('a');
      link.href = `#`; // This would be a real URL in production
      link.setAttribute('download', `laporan-penjualan-${format(new Date(), 'yyyy-MM-dd')}.${exportFormat}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 2000);
  };
  
  // Apply filters
  const applyFilters = () => {
    setFilterDialogOpen(false);
    
    toast({
      title: "Filter Diterapkan",
      description: "Data telah difilter sesuai kriteria yang dipilih",
    });
  };
  
  // Reset filters
  const resetFilters = () => {
    setDateRange({ from: undefined, to: undefined });
    setModuleFilters({
      kasir: true,
      inventory: true,
      finance: true,
      schedule: true,
      employees: true
    });
    setStatusFilter('all');
    setPaymentMethodFilter('all');
    
    toast({
      title: "Filter Direset",
      description: "Semua filter telah direset ke pengaturan awal",
    });
  };

  // Filter products by module
  const filteredProducts = topProducts
    .sort((a, b) => {
      if (!productSortField) return 0;
      
      const direction = productSortDirection === 'asc' ? 1 : -1;
      
      switch(productSortField) {
        case 'name':
          return direction * a.name.localeCompare(b.name);
        case 'quantity':
          return direction * (a.quantity - b.quantity);
        case 'revenue':
          return direction * (a.revenue - b.revenue);
        case 'percentageOfTotal':
          return direction * (a.percentageOfTotal - b.percentageOfTotal);
        default:
          return 0;
      }
    });

  return (
    <PosLayout>
      <div className="container mx-auto p-4 sm:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Laporan Penjualan</h1>
            <p className="text-gray-500">Kelola dan analisis data penjualan Anda</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-red-200 text-red-700 hover:bg-red-50"
              onClick={() => setFilterDialogOpen(true)}
            >
              <FaFilter className="h-4 w-4" />
              <span>Filter</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-red-200 text-red-700 hover:bg-red-50"
              onClick={handlePrint}
              disabled={isPrinting}
            >
              <FaPrint className="h-4 w-4" />
              <span>Cetak</span>
            </Button>
            <Button
              className="flex items-center gap-2 bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500"
              onClick={() => setExportDialogOpen(true)}
              disabled={isExporting}
            >
              <FaDownload className="h-4 w-4" />
              <span>Export</span>
            </Button>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="shadow-md border-red-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Penjualan</p>
                  <h3 className="text-xl font-bold text-red-600">{formatRupiah(12500000)}</h3>
                  <p className="text-xs text-green-500 flex items-center mt-1">
                    <FaArrowUp className="mr-1" />
                    12% dari periode sebelumnya
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-500 to-orange-400 flex items-center justify-center">
                  <FaMoneyBillWave className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-md border-red-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Jumlah Transaksi</p>
                  <h3 className="text-xl font-bold text-red-600">120</h3>
                  <p className="text-xs text-green-500 flex items-center mt-1">
                    <FaArrowUp className="mr-1" />
                    8% dari periode sebelumnya
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-500 to-orange-400 flex items-center justify-center">
                  <FaReceipt className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-md border-red-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Rata-rata Transaksi</p>
                  <h3 className="text-xl font-bold text-red-600">{formatRupiah(104167)}</h3>
                  <p className="text-xs text-red-500 flex items-center mt-1">
                    <FaArrowDown className="mr-1" />
                    3% dari periode sebelumnya
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-500 to-orange-400 flex items-center justify-center">
                  <FaChartLine className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-md border-red-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Pelanggan Aktif</p>
                  <h3 className="text-xl font-bold text-red-600">45</h3>
                  <p className="text-xs text-green-500 flex items-center mt-1">
                    <FaArrowUp className="mr-1" />
                    15% dari periode sebelumnya
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-red-500 to-orange-400 flex items-center justify-center">
                  <FaShoppingBag className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sales Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* YTD Comparison */}
          <Card className="shadow-md border-red-100 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-orange-400"></div>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold">Year to Date (YTD)</CardTitle>
              <CardDescription>Perbandingan penjualan tahun ini dengan tahun lalu</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-red-600">{formatRupiah(comparisonData.ytd.currentYear)}</h3>
                  <p className="text-sm text-gray-500 mt-1">Tahun Ini</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {comparisonData.ytd.percentageChange >= 0 ? 
                      <span className="text-green-600">+{comparisonData.ytd.percentageChange.toFixed(2)}%</span> : 
                      <span className="text-red-600">{comparisonData.ytd.percentageChange.toFixed(2)}%</span>
                    }
                  </div>
                  <div className="flex items-center justify-center">
                    {comparisonData.ytd.percentageChange >= 0 ? 
                      <FaArrowUp className="text-green-600 mr-1" /> : 
                      <FaArrowDown className="text-red-600 mr-1" />
                    }
                    <span className="text-sm text-gray-500">
                      {Math.abs(comparisonData.ytd.percentageChange).toFixed(2)}%
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <h3 className="text-xl font-bold text-gray-400">{formatRupiah(comparisonData.ytd.previousYear)}</h3>
                  <p className="text-sm text-gray-500 mt-1">Tahun Lalu</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* MTD Comparison */}
          <Card className="shadow-md border-red-100 overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-orange-400"></div>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold">Month to Date (MTD)</CardTitle>
              <CardDescription>Perbandingan penjualan bulan ini dengan bulan lalu</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-red-600">{formatRupiah(comparisonData.mtd.currentMonth)}</h3>
                  <p className="text-sm text-gray-500 mt-1">Bulan Ini</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">
                    {comparisonData.mtd.percentageChange >= 0 ? 
                      <span className="text-green-600">+{comparisonData.mtd.percentageChange.toFixed(2)}%</span> : 
                      <span className="text-red-600">{comparisonData.mtd.percentageChange.toFixed(2)}%</span>
                    }
                  </div>
                  <div className="flex items-center justify-center">
                    {comparisonData.mtd.percentageChange >= 0 ? 
                      <FaArrowUp className="text-green-600 mr-1" /> : 
                      <FaArrowDown className="text-red-600 mr-1" />
                    }
                    <span className="text-sm text-gray-500">
                      {Math.abs(comparisonData.mtd.percentageChange).toFixed(2)}%
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <h3 className="text-xl font-bold text-gray-400">{formatRupiah(comparisonData.mtd.previousMonth)}</h3>
                  <p className="text-sm text-gray-500 mt-1">Bulan Lalu</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sales Chart */}
        <Card className="shadow-md border-red-100 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-orange-400"></div>
          <CardHeader className="pb-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl font-bold">Tren Penjualan</CardTitle>
                <CardDescription className="text-gray-500 mt-1">Periode: {period === 'week' ? 'Minggu ini' : period === 'month' ? 'Bulan ini' : 'Tahun ini'}</CardDescription>
              </div>
              <div className="flex flex-col md:flex-row gap-2 items-start md:items-center">
                <Tabs value={period} onValueChange={setPeriod} className="w-full md:w-auto">
                  <TabsList className="grid grid-cols-3 w-full md:w-[300px]">
                    <TabsTrigger value="week" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white">Minggu</TabsTrigger>
                    <TabsTrigger value="month" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white">Bulan</TabsTrigger>
                    <TabsTrigger value="year" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-400 data-[state=active]:text-white">Tahun</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isMounted && (
              <ClientOnlyRecharts height={350}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={formatChartData()}
                    margin={{ top: 10, right: 30, left: 30, bottom: 5 }}
                  >
                    <defs>
                      <linearGradient id="colorPenjualan" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name"
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={{ stroke: '#f1f5f9' }}
                      tickLine={false}
                    />
                    <YAxis 
                      tickFormatter={(value) => formatRupiah(value)}
                      tick={{ fontSize: 12, fill: '#64748b' }}
                      axisLine={{ stroke: '#f1f5f9' }}
                      tickLine={false}
                    />
                    <Tooltip 
                      formatter={(value: any) => [formatRupiah(value), 'Penjualan']}
                      contentStyle={{
                        fontSize: '12px',
                        backgroundColor: 'white',
                        borderRadius: '8px',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                        border: 'none'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="penjualan" 
                      stroke="#ef4444" 
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorPenjualan)" 
                      activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ClientOnlyRecharts>
            )}
          </CardContent>
        </Card>

        {/* Transaction History Table */}
        <Card className="shadow-md border-red-100 overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 to-orange-400"></div>
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl font-bold">Riwayat Transaksi</CardTitle>
                <CardDescription className="text-gray-500 mt-1">
                  Daftar lengkap transaksi penjualan dengan filter dan pencarian
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Cari transaksi, customer, atau metode pembayaran..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full sm:w-80 border-red-200 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Transaction Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      <button
                        onClick={() => handleSort('id')}
                        className="flex items-center hover:text-red-600 transition-colors"
                      >
                        ID Transaksi
                        {getSortIcon('id')}
                      </button>
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      <button
                        onClick={() => handleSort('date')}
                        className="flex items-center hover:text-red-600 transition-colors"
                      >
                        Tanggal
                        {getSortIcon('date')}
                      </button>
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      <button
                        onClick={() => handleSort('customer')}
                        className="flex items-center hover:text-red-600 transition-colors"
                      >
                        Customer
                        {getSortIcon('customer')}
                      </button>
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      <button
                        onClick={() => handleSort('items')}
                        className="flex items-center hover:text-red-600 transition-colors"
                      >
                        Items
                        {getSortIcon('items')}
                      </button>
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      <button
                        onClick={() => handleSort('total')}
                        className="flex items-center hover:text-red-600 transition-colors"
                      >
                        Total
                        {getSortIcon('total')}
                      </button>
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Metode Pembayaran
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map((transaction, index) => (
                    <tr 
                      key={transaction.id}
                      className={`border-b border-gray-100 hover:bg-red-50 transition-colors ${
                        index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <span className="font-mono text-sm text-gray-900">{transaction.id}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-gray-900">{format(new Date(transaction.date), 'dd/MM/yyyy')}</span>
                        <div className="text-xs text-gray-500">{format(new Date(transaction.date), 'HH:mm')}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-gray-900">{transaction.customer}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {transaction.items} item{transaction.items > 1 ? 's' : ''}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-gray-900">{formatRupiah(transaction.total)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          transaction.paymentMethod === 'Cash' ? 'bg-green-100 text-green-800' :
                          transaction.paymentMethod === 'Credit Card' ? 'bg-purple-100 text-purple-800' :
                          transaction.paymentMethod === 'Debit Card' ? 'bg-blue-100 text-blue-800' :
                          transaction.paymentMethod === 'QRIS' ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {transaction.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                          transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          transaction.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          <FaCheckCircle className="mr-1 h-3 w-3" />
                          {transaction.status === 'completed' ? 'Selesai' :
                           transaction.status === 'pending' ? 'Pending' :
                           transaction.status === 'cancelled' ? 'Dibatalkan' : transaction.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => {
                              toast({
                                title: "Detail Transaksi",
                                description: `Menampilkan detail untuk ${transaction.id}`,
                              });
                            }}
                          >
                            <FaReceipt className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-gray-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => {
                              toast({
                                title: "Print Receipt",
                                description: `Mencetak struk untuk ${transaction.id}`,
                              });
                            }}
                          >
                            <FaPrint className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Tampilkan</span>
                <Select value={itemsPerPage.toString()} onValueChange={(value) => setItemsPerPage(parseInt(value))}>
                  <SelectTrigger className="w-20 h-8 border-red-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-gray-500">
                  dari {filteredTransactions.length} transaksi
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <FaChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNumber = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                    if (pageNumber > totalPages) return null;
                    
                    return (
                      <Button
                        key={pageNumber}
                        variant={currentPage === pageNumber ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNumber)}
                        className={currentPage === pageNumber 
                          ? "bg-gradient-to-r from-red-500 to-orange-400 text-white border-0" 
                          : "border-red-200 text-red-700 hover:bg-red-50"
                        }
                      >
                        {pageNumber}
                      </Button>
                    );
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <FaChevronRight className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="text-sm text-gray-500">
                Halaman {currentPage} dari {totalPages}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Dialog */}
      <Dialog open={filterDialogOpen} onOpenChange={setFilterDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Filter Laporan Penjualan</DialogTitle>
            <DialogDescription>
              Atur parameter filter untuk data yang ingin ditampilkan
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Date Range Filter */}
            <div className="space-y-2">
              <Label className="font-medium">Periode Waktu</Label>
              <div className="flex gap-2 items-center">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal border-red-200 text-gray-700 hover:bg-red-50"
                    >
                      <FaCalendarAlt className="mr-2 h-4 w-4 text-red-500" />
                      {dateRange?.from ? (
                        dateRange.to ? (
                          <span>
                            {format(dateRange.from, "dd/MM/yyyy")} - {format(dateRange.to, "dd/MM/yyyy")}
                          </span>
                        ) : (
                          format(dateRange.from, "dd/MM/yyyy")
                        )
                      ) : (
                        <span>Pilih rentang tanggal</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={(range) => {
                        if (range) {
                          setDateRange(range);
                        }
                      }}
                      numberOfMonths={2}
                      className="border border-red-100 rounded-md"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            
            {/* Module Filters */}
            <div className="space-y-2">
              <Label className="font-medium">Integrasi dengan Modul</Label>
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="kasir"
                    checked={moduleFilters.kasir}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, kasir: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="kasir" className="cursor-pointer text-gray-700">Kasir</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="inventory"
                    checked={moduleFilters.inventory}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, inventory: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="inventory" className="cursor-pointer text-gray-700">Inventory</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="finance"
                    checked={moduleFilters.finance}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, finance: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="finance" className="cursor-pointer text-gray-700">Finance</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="schedule"
                    checked={moduleFilters.schedule}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, schedule: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="schedule" className="cursor-pointer text-gray-700">Schedule</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="employees"
                    checked={moduleFilters.employees}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, employees: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="employees" className="cursor-pointer text-gray-700">Karyawan</Label>
                </div>
              </div>
            </div>
            
            {/* Status Filter */}
            <div className="space-y-2">
              <Label className="font-medium">Status Transaksi</Label>
              <Select 
                value={statusFilter} 
                onValueChange={setStatusFilter}
              >
                <SelectTrigger className="border-red-200 focus:ring-red-500">
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="completed">Selesai</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="cancelled">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Payment Method Filter */}
            <div className="space-y-2">
              <Label className="font-medium">Metode Pembayaran</Label>
              <Select 
                value={paymentMethodFilter} 
                onValueChange={setPaymentMethodFilter}
              >
                <SelectTrigger className="border-red-200 focus:ring-red-500">
                  <SelectValue placeholder="Pilih metode pembayaran" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Metode</SelectItem>
                  <SelectItem value="cash">Tunai</SelectItem>
                  <SelectItem value="debit">Kartu Debit</SelectItem>
                  <SelectItem value="credit">Kartu Kredit</SelectItem>
                  <SelectItem value="transfer">Transfer Bank</SelectItem>
                  <SelectItem value="ewallet">E-Wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={resetFilters}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              Reset
            </Button>
            <Button
              onClick={applyFilters}
              className="bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500"
            >
              Terapkan Filter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Export Dialog */}
      <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Export Laporan Penjualan</DialogTitle>
            <DialogDescription>
              Pilih format dan konten data yang ingin di-export
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Export Format */}
            <div className="space-y-2">
              <Label className="font-medium">Format Export</Label>
              <Select value={exportFormat} onValueChange={setExportFormat}>
                <SelectTrigger className="border-red-200 focus:ring-red-500">
                  <SelectValue placeholder="Pilih format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="excel">Excel (.xlsx)</SelectItem>
                  <SelectItem value="csv">CSV (.csv)</SelectItem>
                  <SelectItem value="pdf">PDF (.pdf)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Module Selection */}
            <div className="space-y-2">
              <Label className="font-medium">Data dari Modul</Label>
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="export-kasir"
                    checked={moduleFilters.kasir}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, kasir: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="export-kasir" className="cursor-pointer text-gray-700">Kasir</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="export-inventory"
                    checked={moduleFilters.inventory}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, inventory: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="export-inventory" className="cursor-pointer text-gray-700">Inventory</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="export-finance"
                    checked={moduleFilters.finance}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, finance: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="export-finance" className="cursor-pointer text-gray-700">Finance</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="export-schedule"
                    checked={moduleFilters.schedule}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, schedule: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="export-schedule" className="cursor-pointer text-gray-700">Schedule</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="export-employees"
                    checked={moduleFilters.employees}
                    onCheckedChange={(checked) => 
                      setModuleFilters({...moduleFilters, employees: !!checked})
                    }
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="export-employees" className="cursor-pointer text-gray-700">Karyawan</Label>
                </div>
              </div>
            </div>
            
            {/* Include elements */}
            <div className="space-y-2">
              <Label className="font-medium">Elemen yang Disertakan</Label>
              <div className="grid grid-cols-1 gap-2 pt-1">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="include-charts"
                    defaultChecked
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="include-charts" className="cursor-pointer text-gray-700">Grafik dan Diagram</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="include-transactions"
                    defaultChecked
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="include-transactions" className="cursor-pointer text-gray-700">Data Transaksi</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="include-products"
                    defaultChecked
                    className="text-red-500 focus:ring-red-500"
                  />
                  <Label htmlFor="include-products" className="cursor-pointer text-gray-700">Data Produk</Label>
                </div>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              onClick={handleExport}
              disabled={isExporting}
              className="bg-gradient-to-r from-red-500 to-orange-400 text-white hover:from-red-600 hover:to-orange-500 w-full sm:w-auto"
            >
              {isExporting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Exporting...
                </>
              ) : (
                <>Export Sekarang</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mark this div as printable content */}
      <div className="hidden">
        <div ref={printRef} className="print-content">
          {/* This content will be used for printing */}
          <div className="space-y-6">
            {/* Add sales chart summary */}
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-4">Grafik Penjualan</h2>
              {/* Chart would be rendered here in a real implementation */}
            </div>
            
            {/* Add transaction table summary */}
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-4">Data Transaksi</h2>
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border p-2 text-left">ID</th>
                    <th className="border p-2 text-left">Tanggal</th>
                    <th className="border p-2 text-left">Customer</th>
                    <th className="border p-2 text-left">Total</th>
                    <th className="border p-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 10).map((transaction) => (
                    <tr key={transaction.id}>
                      <td className="border p-2">{transaction.id}</td>
                      <td className="border p-2">{transaction.date}</td>
                      <td className="border p-2">{transaction.customer}</td>
                      <td className="border p-2">{formatRupiah(transaction.total)}</td>
                      <td className="border p-2">{transaction.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Add product summary */}
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-4">Produk Terlaris</h2>
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border p-2 text-left">Produk</th>
                    <th className="border p-2 text-left">Terjual</th>
                    <th className="border p-2 text-left">Pendapatan</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.slice(0, 5).map((product) => (
                    <tr key={product.id}>
                      <td className="border p-2">{product.name}</td>
                      <td className="border p-2">{product.quantity}</td>
                      <td className="border p-2">{formatRupiah(product.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </PosLayout>
  );
};

export default PenjualanPage;
