import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FinanceTransaction } from '../services/billing-finance';
import BillingFinanceService from '../services/billing-finance';
import { AlertCircle, ArrowDownCircle, Calendar, Download, FileText, Filter, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function BillingTransactions() {
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [periodFilter, setPeriodFilter] = useState('all');
  
  // Fetch transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        const data = await BillingFinanceService.getBillingTransactions();
        setTransactions(data);
      } catch (err) {
        console.error('Error fetching billing transactions:', err);
        setError('Gagal memuat data transaksi billing');
      } finally {
        setLoading(false);
      }
    };
    
    fetchTransactions();
  }, []);
  
  // Filter transactions
  const filteredTransactions = transactions.filter(tx => {
    // Search filter
    const matchesSearch = 
      searchTerm === '' || 
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.reference?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Status filter
    const matchesStatus = 
      statusFilter === 'all' || 
      tx.status === statusFilter;
    
    // Period filter
    if (periodFilter === 'all') {
      return matchesSearch && matchesStatus;
    } else {
      const txDate = new Date(tx.date);
      const now = new Date();
      
      switch (periodFilter) {
        case 'this-month': {
          const isThisMonth = 
            txDate.getMonth() === now.getMonth() && 
            txDate.getFullYear() === now.getFullYear();
          return matchesSearch && matchesStatus && isThisMonth;
        }
        case 'last-month': {
          const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
          const isLastMonth = 
            txDate.getMonth() === lastMonth.getMonth() && 
            txDate.getFullYear() === lastMonth.getFullYear();
          return matchesSearch && matchesStatus && isLastMonth;
        }
        case 'this-year': {
          const isThisYear = txDate.getFullYear() === now.getFullYear();
          return matchesSearch && matchesStatus && isThisYear;
        }
        default:
          return matchesSearch && matchesStatus;
      }
    }
  });
  
  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };
  
  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-700">Selesai</Badge>;
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-700">Menunggu</Badge>;
      case 'canceled':
        return <Badge className="bg-gray-100 text-gray-700">Dibatalkan</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };
  
  // Calculate totals
  const totalAmount = filteredTransactions
    .filter(tx => tx.status === 'completed')
    .reduce((sum, tx) => sum + tx.amount, 0);
  
  const pendingAmount = filteredTransactions
    .filter(tx => tx.status === 'pending')
    .reduce((sum, tx) => sum + tx.amount, 0);
  
  return (
    <Card className="border-red-100 shadow-md">
      <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
        <CardTitle className="text-gray-800 flex items-center gap-2">
          <FileText className="h-5 w-5 text-red-600" />
          Transaksi Billing
        </CardTitle>
        <CardDescription>
          Daftar transaksi dari modul billing dan subscription
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 mb-2">{error}</p>
            <Button 
              variant="outline" 
              onClick={() => window.location.reload()}
              className="mt-2"
            >
              Coba Lagi
            </Button>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <Card className="bg-green-50 border-green-100">
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Total Terbayar</p>
                      <p className="text-xl font-semibold text-green-700">{formatCurrency(totalAmount)}</p>
                    </div>
                    <div className="h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                      <ArrowDownCircle className="h-5 w-5 text-green-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-amber-50 border-amber-100">
                <CardContent className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-gray-600">Menunggu Pembayaran</p>
                      <p className="text-xl font-semibold text-amber-700">{formatCurrency(pendingAmount)}</p>
                    </div>
                    <div className="h-10 w-10 bg-amber-100 rounded-full flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-amber-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Cari transaksi..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              
              <div className="flex gap-2">
                <div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <div className="flex items-center">
                        <Filter className="h-4 w-4 mr-2" />
                        <span>Status</span>
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="completed">Selesai</SelectItem>
                      <SelectItem value="pending">Menunggu</SelectItem>
                      <SelectItem value="canceled">Dibatalkan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Select value={periodFilter} onValueChange={setPeriodFilter}>
                    <SelectTrigger className="w-[140px]">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>Periode</span>
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Waktu</SelectItem>
                      <SelectItem value="this-month">Bulan Ini</SelectItem>
                      <SelectItem value="last-month">Bulan Lalu</SelectItem>
                      <SelectItem value="this-year">Tahun Ini</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button variant="outline" size="icon" className="h-10 w-10">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {/* Transactions Table */}
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-12 border rounded-md">
                <FileText className="h-10 w-10 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-1">Tidak Ada Transaksi</h3>
                <p className="text-gray-500">Tidak ada transaksi yang sesuai dengan filter Anda</p>
              </div>
            ) : (
              <div className="border rounded-md overflow-hidden">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="w-[100px]">Tanggal</TableHead>
                      <TableHead>Deskripsi</TableHead>
                      <TableHead>Referensi</TableHead>
                      <TableHead className="text-right">Jumlah</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className="font-medium">{formatDate(tx.date)}</TableCell>
                        <TableCell>{tx.description}</TableCell>
                        <TableCell>{tx.reference || '-'}</TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(tx.amount)}
                        </TableCell>
                        <TableCell>{getStatusBadge(tx.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
