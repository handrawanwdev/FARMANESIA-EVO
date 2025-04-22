import React, { useState, useEffect } from 'react';
import { Breadcrumbs } from '@/components/common/breadcrumbs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  FaCalendarAlt, FaDownload, FaFilter, FaPrint, FaSearch, 
  FaSort, FaSortDown, FaSortUp, FaArrowUp, FaArrowDown, 
  FaReceipt, FaMoneyBillWave, FaCreditCard, FaQrcode, FaWallet,
  FaUser, FaShoppingCart, FaCheckCircle, FaTimesCircle, FaClock,
  FaBars
} from 'react-icons/fa';
import ClientOnly from '@/components/common/client-only';
import { formatRupiah } from '@/lib/formatter';
import SimpleHeader from '@/components/shared/simple-header';
import { Pagination } from '@/components/ui/pagination-numbered';
import POSSidebar from '@/modules/pos/components/POSSidebar';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

// Interface untuk data transaksi
interface Transaction {
  id: string;
  date: string;
  time: string;
  customer: string;
  cashier: string;
  items: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'qris' | 'ewallet';
  status: 'completed' | 'pending' | 'cancelled';
  shift: string;
}

// Data transaksi dummy
const dummyTransactions: Transaction[] = Array.from({ length: 50 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * 30));
  
  const statuses = ['completed', 'pending', 'cancelled'] as const;
  const paymentMethods = ['cash', 'card', 'qris', 'ewallet'] as const;
  
  return {
    id: `TRX-${(10000 + i).toString()}`,
    date: format(date, 'dd MMM yyyy', { locale: id }),
    time: format(date, 'HH:mm', { locale: id }),
    customer: Math.random() > 0.3 ? `Pelanggan ${i % 15 + 1}` : 'Umum',
    cashier: `Kasir ${i % 3 + 1}`,
    items: Math.floor(Math.random() * 10) + 1,
    total: Math.floor(Math.random() * 500000) + 10000,
    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
    status: statuses[Math.floor(Math.random() * (statuses.length - 0.2))], // Weighted to completed
    shift: `Shift ${Math.floor(Math.random() * 3) + 1}`
  };
});

const TransaksiPage = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [period, setPeriod] = useState<string>('all');
  const [sortField, setSortField] = useState<keyof Transaction>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>(dummyTransactions);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');

  // Toggle sidebar
  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // Filter, sort and paginate transactions
  useEffect(() => {
    let filtered = [...dummyTransactions];
    
    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        tx => tx.id.toLowerCase().includes(searchLower) || 
              tx.customer.toLowerCase().includes(searchLower) ||
              tx.cashier.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply period filter
    if (period !== 'all') {
      const today = new Date();
      const startOfPeriod = new Date();
      
      switch (period) {
        case 'today':
          startOfPeriod.setHours(0, 0, 0, 0);
          break;
        case 'week':
          startOfPeriod.setDate(today.getDate() - 7);
          break;
        case 'month':
          startOfPeriod.setMonth(today.getMonth() - 1);
          break;
      }
      
      filtered = filtered.filter(tx => {
        const txDate = new Date(tx.date);
        return txDate >= startOfPeriod && txDate <= today;
      });
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(tx => tx.status === statusFilter);
    }
    
    // Apply payment method filter
    if (paymentFilter !== 'all') {
      filtered = filtered.filter(tx => tx.paymentMethod === paymentFilter);
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      const fieldA = a[sortField];
      const fieldB = b[sortField];
      
      if (typeof fieldA === 'string' && typeof fieldB === 'string') {
        return sortDirection === 'asc' 
          ? fieldA.localeCompare(fieldB) 
          : fieldB.localeCompare(fieldA);
      } else if (typeof fieldA === 'number' && typeof fieldB === 'number') {
        return sortDirection === 'asc' ? fieldA - fieldB : fieldB - fieldA;
      }
      
      return 0;
    });
    
    setFilteredTransactions(filtered);
  }, [searchTerm, period, sortField, sortDirection, statusFilter, paymentFilter]);

  // Paginated transactions
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Total pages
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  // Handle sort click
  const handleSortClick = (field: keyof Transaction) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Payment method icon
  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'cash': return <FaMoneyBillWave className="text-green-500" />;
      case 'card': return <FaCreditCard className="text-blue-500" />;
      case 'qris': return <FaQrcode className="text-purple-500" />;
      case 'ewallet': return <FaWallet className="text-orange-500" />;
      default: return <FaMoneyBillWave className="text-gray-500" />;
    }
  };

  // Status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500 hover:bg-green-600"><FaCheckCircle className="mr-1" /> Selesai</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600"><FaClock className="mr-1" /> Pending</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500 hover:bg-red-600"><FaTimesCircle className="mr-1" /> Dibatalkan</Badge>;
      default:
        return <Badge className="bg-gray-500">Unknown</Badge>;
    }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <POSSidebar isCollapsed={isSidebarCollapsed} toggleSidebar={toggleSidebar} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 z-10">
          <div className="px-4 sm:px-6">
            <div className="flex justify-between items-center py-2">
              <div className="flex items-center space-x-3">
                <button 
                  onClick={toggleSidebar} 
                  className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md"
                >
                  <FaBars size={16} />
                </button>
                <h1 className="text-lg font-bold text-gray-900">Transaksi POS</h1>
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <div className="flex-1 overflow-auto p-4">
          <div className="max-w-7xl mx-auto">
            <Breadcrumbs items={[
              { title: 'POS', href: '/pos' },
              { title: 'Transaksi', href: '/pos/transaksi' }
            ]} />
            
            <Card className="mt-4">
              <CardHeader className="pb-2">
                <CardTitle>Daftar Transaksi</CardTitle>
                <CardDescription>
                  Kelola dan lihat semua transaksi POS kasir
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                {/* Filters */}
                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className="relative">
                    <Input
                      placeholder="Cari transaksi..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                    <FaSearch className="absolute left-3 top-[50%] transform -translate-y-1/2 text-gray-400" />
                  </div>
                  
                  <Select value={period} onValueChange={setPeriod}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter periode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua periode</SelectItem>
                      <SelectItem value="today">Hari ini</SelectItem>
                      <SelectItem value="week">Minggu ini</SelectItem>
                      <SelectItem value="month">Bulan ini</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua status</SelectItem>
                      <SelectItem value="completed">Selesai</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="cancelled">Dibatalkan</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter pembayaran" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua metode</SelectItem>
                      <SelectItem value="cash">Tunai</SelectItem>
                      <SelectItem value="card">Kartu</SelectItem>
                      <SelectItem value="qris">QRIS</SelectItem>
                      <SelectItem value="ewallet">E-Wallet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Actions */}
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">
                      Menampilkan {filteredTransactions.length} transaksi
                    </span>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" className="flex items-center gap-1">
                      <FaPrint className="h-4 w-4" />
                      <span className="hidden sm:inline">Cetak</span>
                    </Button>
                    <Button variant="outline" size="sm" className="flex items-center gap-1">
                      <FaDownload className="h-4 w-4" />
                      <span className="hidden sm:inline">Export</span>
                    </Button>
                  </div>
                </div>
                
                {/* Transactions Table */}
                <div className="rounded-md border overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" 
                            onClick={() => handleSortClick('id')}>
                          <div className="flex items-center">
                            Kode
                            {sortField === 'id' && (
                              sortDirection === 'asc' ? <FaSortUp className="ml-1" /> : <FaSortDown className="ml-1" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" 
                            onClick={() => handleSortClick('date')}>
                          <div className="flex items-center">
                            Tanggal/Waktu
                            {sortField === 'date' && (
                              sortDirection === 'asc' ? <FaSortUp className="ml-1" /> : <FaSortDown className="ml-1" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" 
                            onClick={() => handleSortClick('customer')}>
                          <div className="flex items-center">
                            Pelanggan
                            {sortField === 'customer' && (
                              sortDirection === 'asc' ? <FaSortUp className="ml-1" /> : <FaSortDown className="ml-1" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" 
                            onClick={() => handleSortClick('items')}>
                          <div className="flex items-center">
                            Item
                            {sortField === 'items' && (
                              sortDirection === 'asc' ? <FaSortUp className="ml-1" /> : <FaSortDown className="ml-1" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer" 
                            onClick={() => handleSortClick('total')}>
                          <div className="flex items-center">
                            Total
                            {sortField === 'total' && (
                              sortDirection === 'asc' ? <FaSortUp className="ml-1" /> : <FaSortDown className="ml-1" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer">
                          <div className="flex items-center">
                            Pembayaran
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer">
                          <div className="flex items-center">
                            Status
                          </div>
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider cursor-pointer">
                          <div className="flex items-center">
                            Aksi
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {paginatedTransactions.map((transaction, index) => (
                        <tr key={transaction.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                            {transaction.id}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            <div>{transaction.date}</div>
                            <div className="text-xs">{transaction.time}</div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            <div className="flex items-center">
                              <FaUser className="mr-2 text-gray-400" />
                              {transaction.customer}
                            </div>
                            <div className="text-xs text-gray-400">
                              Kasir: {transaction.cashier}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            <div className="flex items-center">
                              <FaShoppingCart className="mr-2 text-gray-400" />
                              {transaction.items} item
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">
                            {formatRupiah(transaction.total)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            <div className="flex items-center">
                              {getPaymentMethodIcon(transaction.paymentMethod)}
                              <span className="ml-2">
                                {transaction.paymentMethod === 'cash' ? 'Tunai' : 
                                 transaction.paymentMethod === 'card' ? 'Kartu' : 
                                 transaction.paymentMethod === 'qris' ? 'QRIS' : 'E-Wallet'}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {getStatusBadge(transaction.status)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex space-x-2">
                              <Button variant="outline" size="sm" className="h-8 px-2">
                                <FaReceipt className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm" className="h-8 px-2">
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
                <div className="mt-4 flex justify-between items-center">
                  <div className="flex items-center">
                    <Select 
                      value={itemsPerPage.toString()} 
                      onValueChange={(value) => {
                        setItemsPerPage(parseInt(value));
                        setCurrentPage(1);
                      }}
                    >
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="Tampilkan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 per halaman</SelectItem>
                        <SelectItem value="10">10 per halaman</SelectItem>
                        <SelectItem value="25">25 per halaman</SelectItem>
                        <SelectItem value="50">50 per halaman</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex justify-center">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransaksiPage;
