import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { FaFilePdf, FaFileInvoice, FaDownload, FaEye, FaSearch, FaCreditCard, FaHistory, FaCalendarAlt, FaFilter, FaPrint } from 'react-icons/fa';
import { AlertCircle, ArrowDown, ArrowUp, Calendar, Check, CreditCard, ExternalLink, Eye, FileText, Filter, Printer, Receipt, X, RefreshCw, Clock } from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '@/components/LoadingSpinner';
import { toast } from 'react-hot-toast';

// Menambahkan interface untuk item details
interface InvoiceItem {
  description: string;
  amount: number;
}

interface InvoiceDetails {
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
}

interface Invoice {
  paymentMethod: string;
  transactionId: string;
  id: string;
  tenantId?: string;
  date?: string;
  createdAt: string;
  dueDate: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'overdue' | 'canceled';
  description: string;
  paidAt?: string;
  details?: InvoiceDetails;
  invoiceNumber?: string;
}

// Interface untuk filter state
interface FilterState {
  status: string;
  dateRange: string;
  search: string;
}

export function InvoiceManagement() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showInvoiceDetail, setShowInvoiceDetail] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  
  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    dateRange: 'all',
    search: '',
  });

  // Fetch invoices from API
  useEffect(() => {
    const fetchInvoices = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await axios.get('/api/billing/invoices', {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        if (response.data.success) {
          // Transform API data to match our interface
          const formattedInvoices = response.data.data.map((invoice: any) => ({
            ...invoice,
            date: invoice.createdAt,
            invoiceNumber: invoice.id.toUpperCase(),
            // Add mock details for demonstration
            details: {
              items: [
                {
                  description: invoice.description,
                  amount: invoice.amount,
                }
              ],
              subtotal: invoice.amount - (invoice.amount * 0.11),
              tax: invoice.amount * 0.11,
              total: invoice.amount
            }
          }));
          
          setInvoices(formattedInvoices);
          setFilteredInvoices(formattedInvoices);
        } else {
          throw new Error('Failed to fetch invoices');
        }
      } catch (error) {
        console.error('Error fetching invoices:', error);
        setError('Gagal memuat data faktur. Silakan coba lagi nanti.');
        // Keep using default or previously loaded data
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchInvoices();
  }, []);

  // Filter invoices based on filters
  useEffect(() => {
    let result = [...invoices];
    
    // Filter by status
    if (filters.status !== 'all') {
      result = result.filter(invoice => invoice.status === filters.status);
    }
    
    // Filter by date range
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const startDate = new Date();
      
      switch (filters.dateRange) {
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case '3months':
          startDate.setMonth(now.getMonth() - 3);
          break;
        case '6months':
          startDate.setMonth(now.getMonth() - 6);
          break;
        case 'year':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
      }
      
      result = result.filter(invoice => new Date(invoice.date || invoice.createdAt) >= startDate);
    }
    
    // Filter by search term
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      result = result.filter(invoice => 
        invoice.id.toLowerCase().includes(searchTerm) || 
        invoice.description.toLowerCase().includes(searchTerm)
      );
    }
    
    setFilteredInvoices(result);
  }, [filters, invoices]);

  // Handle filter changes
  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Handle viewing invoice details
  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceDetail(true);
  };

  // Get badge style based on status
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
            <Check className="h-3 w-3 mr-1" /> Lunas
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200">
            <Clock className="h-3 w-3 mr-1" /> Menunggu
          </Badge>
        );
      case 'overdue':
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-200">
            <AlertCircle className="h-3 w-3 mr-1" /> Terlambat
          </Badge>
        );
      case 'canceled':
        return (
          <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">
            <X className="h-3 w-3 mr-1" /> Dibatalkan
          </Badge>
        );
      default:
        return null;
    }
  };

  // Format currency
  const formatCurrency = (amount: number, currency = 'IDR') => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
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

  // If loading, show a loading spinner
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" text="Memuat data faktur..." />
      </div>
    );
  }

  // If there's an error, show error message
  if (error) {
    return (
      <Card className="border-red-100 shadow-md">
        <CardHeader className="bg-red-50">
          <CardTitle className="text-red-600">
            <AlertCircle className="inline-block mr-2 h-5 w-5" />
            Terjadi Kesalahan
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-gray-700">{error}</p>
          <Button 
            onClick={() => window.location.reload()} 
            variant="outline" 
            className="mt-4"
          >
            <RefreshCw className="h-4 w-4 mr-2" /> Coba Lagi
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Outstanding Invoices */}
      <Card className="border-orange-100 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500"></div>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center">
            <AlertCircle className="h-5 w-5 text-orange-500 mr-2" /> 
            Invoice Yang Belum Dibayar
          </CardTitle>
          <CardDescription>
            Invoice yang belum dibayar dan perlu segera dilunasi
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredInvoices.length > 0 ? (
            <div className="space-y-4">
              {filteredInvoices.map(invoice => (
                <Card key={invoice.id} className="border-yellow-100 overflow-hidden shadow-sm hover:shadow-md transition-all">
                  <div className="h-1 bg-gradient-to-r from-yellow-400 to-orange-400"></div>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div className="mb-4 md:mb-0">
                        <div className="flex items-center">
                          <Receipt className="text-orange-500 h-5 w-5 mr-2" />
                          <h3 className="font-semibold text-gray-800">{invoice.id}</h3>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{invoice.description}</p>
                      </div>
                      
                      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Jumlah</p>
                          <p className="font-semibold">{formatCurrency(invoice.amount)}</p>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Jatuh Tempo</p>
                          <p className="font-semibold text-orange-700">{formatDate(invoice.dueDate)}</p>
                        </div>
                        
                        <div className="text-right md:ml-2">
                          {getStatusBadge(invoice.status)}
                        </div>
                        
                        <div className="flex gap-2 mt-2 md:mt-0 md:ml-4">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-gray-700"
                            onClick={() => handleViewInvoice(invoice)}
                          >
                            <Eye className="h-4 w-4 mr-1" /> Detail
                          </Button>
                          <Button 
                            size="sm"
                            className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                            onClick={() => handleViewInvoice(invoice)}
                          >
                            <CreditCard className="h-4 w-4 mr-1" /> Bayar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
              <Check className="h-12 w-12 text-green-500 mx-auto mb-3" />
              <p className="text-lg font-medium text-gray-700">Tidak ada invoice yang belum dibayar</p>
              <p className="text-sm text-gray-500 mt-1">Semua invoice telah dibayar. Terima kasih!</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* All Invoices */}
      <Card className="border-orange-100 overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500"></div>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 text-orange-500 mr-2" /> 
                Riwayat Invoice
              </CardTitle>
              <CardDescription>Daftar lengkap invoice dari transaksi Anda</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div className="flex gap-2 flex-wrap">
              <div className="flex items-center">
                <div className="relative w-full md:w-64">
                  <FaSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Cari invoice..."
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              
              <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
                <SelectTrigger className="w-[140px]">
                  <div className="flex items-center">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Status" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="paid">Lunas</SelectItem>
                  <SelectItem value="pending">Belum Lunas</SelectItem>
                  <SelectItem value="overdue">Terlambat</SelectItem>
                  <SelectItem value="canceled">Dibatalkan</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filters.dateRange} onValueChange={(value) => handleFilterChange('dateRange', value)}>
                <SelectTrigger className="w-[160px]">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Periode" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Waktu</SelectItem>
                  <SelectItem value="month">Bulan Ini</SelectItem>
                  <SelectItem value="3months">3 Bulan Terakhir</SelectItem>
                  <SelectItem value="6months">6 Bulan Terakhir</SelectItem>
                  <SelectItem value="year">Tahun Ini</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex items-center text-gray-700 border-gray-200">
                <Printer className="h-4 w-4 mr-1" />
                Print
              </Button>
              <Button variant="outline" size="sm" className="flex items-center text-gray-700 border-gray-200">
                <FaDownload className="h-4 w-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
          
          {/* Tab navigation for invoices */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="all" className="flex items-center justify-center gap-1">
                <FileText className="h-4 w-4" />
                <span>Semua Invoice</span>
              </TabsTrigger>
              <TabsTrigger value="paid" className="flex items-center justify-center gap-1">
                <Check className="h-4 w-4" />
                <span>Lunas</span>
              </TabsTrigger>
              <TabsTrigger value="pending" className="flex items-center justify-center gap-1">
                <AlertCircle className="h-4 w-4" />
                <span>Belum Lunas</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-0">
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader className="bg-orange-50">
                    <TableRow>
                      <TableHead className="font-medium">Invoice ID</TableHead>
                      <TableHead className="font-medium">Tanggal Terbit</TableHead>
                      <TableHead className="font-medium">Jatuh Tempo</TableHead>
                      <TableHead className="font-medium">Jumlah</TableHead>
                      <TableHead className="font-medium">Status</TableHead>
                      <TableHead className="font-medium">Deskripsi</TableHead>
                      <TableHead className="font-medium text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.length > 0 ? (
                      filteredInvoices.map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">{invoice.id}</TableCell>
                          <TableCell>{formatDate(invoice.date || invoice.createdAt)}</TableCell>
                          <TableCell>{formatDate(invoice.dueDate)}</TableCell>
                          <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                          <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                          <TableCell>{invoice.description}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleViewInvoice(invoice)}
                                className="h-8 w-8"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {invoice.status === 'pending' && (
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => handleViewInvoice(invoice)}
                                  className="h-8 w-8 text-orange-600"
                                >
                                  <CreditCard className="h-4 w-4" />
                                </Button>
                              )}
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <FaDownload className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          Tidak ada invoice yang cocok dengan filter.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            
            <TabsContent value="paid" className="mt-0">
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader className="bg-orange-50">
                    <TableRow>
                      <TableHead className="font-medium">Invoice ID</TableHead>
                      <TableHead className="font-medium">Tanggal Terbit</TableHead>
                      <TableHead className="font-medium">Tanggal Bayar</TableHead>
                      <TableHead className="font-medium">Jumlah</TableHead>
                      <TableHead className="font-medium">Metode Pembayaran</TableHead>
                      <TableHead className="font-medium">Deskripsi</TableHead>
                      <TableHead className="font-medium text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.filter(invoice => invoice.status === 'paid').length > 0 ? (
                      filteredInvoices.filter(invoice => invoice.status === 'paid').map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">{invoice.id}</TableCell>
                          <TableCell>{formatDate(invoice.date || invoice.createdAt)}</TableCell>
                          <TableCell className="text-green-700">{formatDate(invoice.paidAt || '')}</TableCell>
                          <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                          <TableCell>{invoice.paymentMethod || '-'}</TableCell>
                          <TableCell>{invoice.description}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleViewInvoice(invoice)}
                                className="h-8 w-8"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <FaDownload className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          Tidak ada invoice yang sudah dibayar.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            
            <TabsContent value="pending" className="mt-0">
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader className="bg-orange-50">
                    <TableRow>
                      <TableHead className="font-medium">Invoice ID</TableHead>
                      <TableHead className="font-medium">Tanggal Terbit</TableHead>
                      <TableHead className="font-medium">Jatuh Tempo</TableHead>
                      <TableHead className="font-medium">Jumlah</TableHead>
                      <TableHead className="font-medium">Status</TableHead>
                      <TableHead className="font-medium">Deskripsi</TableHead>
                      <TableHead className="font-medium text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.filter(invoice => invoice.status === 'pending').length > 0 ? (
                      filteredInvoices.filter(invoice => invoice.status === 'pending').map((invoice) => (
                        <TableRow key={invoice.id}>
                          <TableCell className="font-medium">{invoice.id}</TableCell>
                          <TableCell>{formatDate(invoice.date || invoice.createdAt)}</TableCell>
                          <TableCell className="text-orange-700">{formatDate(invoice.dueDate)}</TableCell>
                          <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                          <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                          <TableCell>{invoice.description}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleViewInvoice(invoice)}
                                className="h-8 w-8"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleViewInvoice(invoice)}
                                className="h-8 w-8 text-orange-600"
                              >
                                <CreditCard className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <FaDownload className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          Tidak ada invoice yang belum dibayar.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Invoice Detail Dialog */}
      <Dialog open={showInvoiceDetail} onOpenChange={setShowInvoiceDetail}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-orange-500" />
              Detail Invoice {selectedInvoice?.id}
            </DialogTitle>
            <DialogDescription>
              Informasi lengkap invoice dan rincian pembayaran
            </DialogDescription>
          </DialogHeader>
          
          {selectedInvoice && (
            <div className="py-4">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-semibold text-lg text-gray-800">FARMANESIA POS</h3>
                  <p className="text-sm text-gray-600">Jl. Teknologi Digital No. 21</p>
                  <p className="text-sm text-gray-600">Jakarta Selatan, 12950</p>
                  <p className="text-sm text-gray-600">support@farmanesia.com</p>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium mb-2">
                    {selectedInvoice.status === 'paid' ? (
                      <>
                        <Check className="h-4 w-4" /> LUNAS
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4" /> BELUM LUNAS
                      </>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">Invoice #{selectedInvoice.id}</p>
                  <p className="text-sm text-gray-600">Tanggal Terbit: {formatDate(selectedInvoice.date || selectedInvoice.createdAt)}</p>
                  <p className="text-sm text-gray-600">Jatuh Tempo: {formatDate(selectedInvoice.dueDate)}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="my-6">
                <h3 className="font-medium text-gray-800 mb-2">Invoice Untuk:</h3>
                <p className="text-sm">Apotek Sehat Farma</p>
                <p className="text-sm text-gray-600">Jl. Kesehatan No. 45</p>
                <p className="text-sm text-gray-600">Jakarta Barat, 11540</p>
                <p className="text-sm text-gray-600">owner@apoteksehatfarma.com</p>
              </div>
              
              <div className="rounded-md border overflow-hidden mt-6">
                <Table>
                  <TableHeader className="bg-orange-50">
                    <TableRow>
                      <TableHead className="w-[60%]">Deskripsi</TableHead>
                      <TableHead className="text-right">Harga</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedInvoice.details?.items.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>{item.description}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.amount)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell className="font-medium">Subtotal</TableCell>
                      <TableCell className="text-right">{formatCurrency(selectedInvoice.details?.subtotal || 0)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Pajak (PPN 11%)</TableCell>
                      <TableCell className="text-right">{formatCurrency(selectedInvoice.details?.tax || 0)}</TableCell>
                    </TableRow>
                    <TableRow className="bg-orange-50">
                      <TableCell className="font-bold text-lg">Total</TableCell>
                      <TableCell className="text-right font-bold text-lg">{formatCurrency(selectedInvoice.amount)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              
              {selectedInvoice.status === 'paid' && (
                <div className="mt-6 p-4 bg-green-50 border border-green-100 rounded-md">
                  <h3 className="font-medium text-green-800 flex items-center gap-1 mb-2">
                    <Check className="h-4 w-4" /> Informasi Pembayaran
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Tanggal Pembayaran</p>
                      <p className="font-medium">{formatDate(selectedInvoice.paidAt || '')}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Metode Pembayaran</p>
                      <p className="font-medium">{selectedInvoice.paymentMethod || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">ID Transaksi</p>
                      <p className="font-medium">{selectedInvoice.transactionId || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <Badge className="bg-green-500 hover:bg-green-600">Lunas</Badge>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="mt-8 bg-gray-50 p-4 rounded-md text-center">
                <p className="text-sm text-gray-600 mb-1">Terima kasih atas kepercayaan Anda menggunakan FARMAX POS</p>
                <p className="text-xs text-gray-500">Jika ada pertanyaan, silakan hubungi support@farmanesia.com</p>
              </div>
            </div>
          )}
          
          <DialogFooter className="flex gap-2">
            <Button variant="outline" className="flex items-center gap-2">
              <Printer className="h-4 w-4" /> Cetak Invoice
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <FaDownload className="h-4 w-4" /> Download PDF
            </Button>
            {selectedInvoice?.status === 'pending' && (
              <Button 
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 flex items-center gap-2"
                onClick={() => {
                  setShowInvoiceDetail(false);
                  // setShowPaymentModal(true);
                }}
              >
                <CreditCard className="h-4 w-4" /> Bayar Sekarang
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
