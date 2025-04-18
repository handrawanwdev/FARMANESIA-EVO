import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
// Import UI components from their actual location
// If these components are from a UI library like shadcn/ui, they should be imported from the components folder
import { 
  Card, CardContent, CardHeader, CardTitle, CardDescription
} from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { 
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell 
} from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { 
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem 
} from '../../components/ui/select';
import { 
  Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext 
} from '../../components/ui/pagination';
import { 
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter 
} from '../../components/ui/dialog';
import { 
  FaExchangeAlt, FaCalendarAlt, FaSearch, FaFilter, 
  FaDownload, FaPlus, FaEye, FaEdit, FaTrash,
  FaLongArrowAltRight, FaUniversity, FaWallet,
  FaExclamationTriangle, FaSpinner, FaChevronLeft, FaChevronRight,
  FaFileExport
} from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import transfersService, { Transfer, TransferAccount, TransferFilter } from '../../services/transfersService';
import { formatCurrency, formatDate, formatRelativeTime } from '../../utils/formatters';

const TransfersComponent: React.FC = () => {
  // Auth state
  const { user } = useAuth();
  
  // Data state
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [accounts, setAccounts] = useState<TransferAccount[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // Form state for new transfer
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [sourceAccountId, setSourceAccountId] = useState<string>('');
  const [destinationAccountId, setDestinationAccountId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filters, setFilters] = useState<TransferFilter>({
    type: '',
    startDate: '',
    endDate: '',
    status: ''
  });
  
  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  
  // Function to fetch transfers
  const fetchTransfers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await transfersService.getTransfers(
        pagination.page, 
        pagination.limit, 
        {
          ...filters,
          search: searchTerm,
          // Add tenant and branch from user context in a real app
          tenantId: 'default',
          branchId: user?.branchId || 'BR-001'
        }
      );
      
      if (data) {
        setTransfers(data.transfers || []);
        setAccounts(data.accounts || []);
        setPagination({
          ...pagination,
          total: data.pagination.total,
          pages: data.pagination.pages
        });
      } else {
        setError('Failed to load transfers data');
      }
    } catch (err) {
      console.error('Error fetching transfers:', err);
      setError('Error fetching transfers. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Fetch transfers on component mount
  useEffect(() => {
    fetchTransfers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.limit]);
  
  // Handle search
  const handleSearch = () => {
    setPagination({ ...pagination, page: 1 }); // Reset to first page
    fetchTransfers();
  };
  
  // Handle form submission for new transfer
  const handleSubmitTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!sourceAccountId || !destinationAccountId || !amount) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    if (sourceAccountId === destinationAccountId) {
      toast.error('Source and destination accounts cannot be the same');
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      const result = await transfersService.createTransfer({
        sourceAccountId,
        destinationAccountId,
        amount: Number(amount.replace(/[^0-9]/g, '')),
        description,
        branchId: user?.branchId || 'BR-001',
        tenantId: 'default'
      });
      
      if (result) {
        toast.success('Transfer created successfully');
        
        // Reset form and close dialog
        setSourceAccountId('');
        setDestinationAccountId('');
        setAmount('');
        setDescription('');
        setFormOpen(false);
        
        // Refresh data
        fetchTransfers();
      } else {
        toast.error('Failed to create transfer');
      }
    } catch (err) {
      console.error('Error creating transfer:', err);
      toast.error('Error creating transfer');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Format amount with thousand separator as user types
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove non-numeric characters
    const value = e.target.value.replace(/[^0-9]/g, '');
    
    // Format with thousand separators
    if (value) {
      const formattedValue = Number(value).toLocaleString('id-ID');
      setAmount(formattedValue);
    } else {
      setAmount('');
    }
  };
  
  // Handle export
  const handleExport = async (format: 'csv' | 'excel') => {
    const url = await transfersService.exportTransfers(format, {
      ...filters,
      search: searchTerm,
      tenantId: 'default',
      branchId: user?.branchId || 'BR-001'
    });
    
    if (url) {
      // Create temporary link and trigger download
      const a = document.createElement('a');
      a.href = url;
      a.download = `transfers_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };
  
  // Get badge color based on transfer type
  const getTransferBadgeColor = (type: string) => {
    switch (type) {
      case 'Deposit':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'Withdrawal':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Transfer':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-orange-50 text-orange-700 border-orange-200';
    }
  };

  // Get status badge color
  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'Pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Failed':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };
  
  // Get account icon based on type
  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'Bank':
        return <FaUniversity className="h-4 w-4 text-orange-500" />;
      case 'Cash':
        return <FaWallet className="h-4 w-4 text-orange-500" />;
      default:
        return <FaWallet className="h-4 w-4 text-orange-500" />;
    }
  };
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center mb-6">
        <div className="h-8 w-1.5 bg-gradient-to-b from-orange-400 to-amber-500 rounded-full mr-3"></div>
        <h2 className="text-xl font-bold text-gray-800">Transfer Dana</h2>
      </div>
      
      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
          <FaExclamationTriangle className="h-5 w-5 text-red-500 mr-2" />
          <span>{error}</span>
        </div>
      )}
      
      {/* Account Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          // Loading skeletons
          Array(4).fill(0).map((_, i) => (
            <Card key={`skeleton-${i}`} className="overflow-hidden border-orange-100 neo-shadow relative group animate-pulse">
              <div className="h-1.5 w-full bg-gradient-to-r from-orange-200 via-amber-200 to-orange-200"></div>
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <div className="p-2 rounded-lg mr-3 bg-orange-100"></div>
                  <div className="h-4 w-32 bg-gray-200 rounded"></div>
                </div>
                <div className="text-right">
                  <div className="h-3 w-16 bg-gray-200 rounded mb-1"></div>
                  <div className="h-5 w-28 bg-gray-200 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          accounts.map((account) => (
            <Card key={account.id} className="overflow-hidden border-orange-100 neo-shadow relative group hover:shadow-md transition-all duration-300 hover:-translate-y-1">
              <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100 rounded-full opacity-20 transform translate-x-8 -translate-y-8"></div>
              <CardContent className="p-4">
                <div className="flex items-center mb-2">
                  <div className="p-2 rounded-lg mr-3 bg-gradient-to-br from-orange-100 to-amber-100">
                    {getAccountIcon(account.type)}
                  </div>
                  <h3 className="font-semibold text-gray-800">{account.name}</h3>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-1">Saldo</p>
                  <p className="text-lg font-bold text-gray-800">{formatCurrency(account.balance)}</p>
                </div>
                <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-gradient-to-br from-orange-100 to-amber-50 rounded-full opacity-30 transform group-hover:scale-110 transition-transform duration-500"></div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Quick Transfer Button */}
      <div className="flex justify-end">
        <Button 
          onClick={() => setFormOpen(true)}
          className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
        >
          <FaPlus className="h-4 w-4 mr-2" />
          Transfer Baru
        </Button>
      </div>
      
      {/* Search and Filter */}
      <Card className="border-orange-100 overflow-hidden neo-shadow relative">
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
        <CardContent className="p-4 bg-gradient-to-r from-orange-50 to-amber-50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-2 flex-grow">
              <div className="relative flex-grow max-w-md">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Cari transfer..."
                  className="pl-10 text-sm border-orange-100 focus-visible:ring-orange-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              
              <Select 
                value={filters.type}
                onValueChange={(value) => setFilters({...filters, type: value})}
              >
                <SelectTrigger className="w-[180px] border-orange-100">
                  <SelectValue placeholder="Semua Tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Semua Tipe</SelectItem>
                  <SelectItem value="Deposit">Deposit</SelectItem>
                  <SelectItem value="Withdrawal">Withdrawal</SelectItem>
                  <SelectItem value="Transfer">Transfer</SelectItem>
                </SelectContent>
              </Select>
              
              <Select 
                value={filters.status}
                onValueChange={(value) => setFilters({...filters, status: value})}
              >
                <SelectTrigger className="w-[180px] border-orange-100">
                  <SelectValue placeholder="Semua Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Semua Status</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              
              <Button 
                onClick={handleSearch} 
                variant="outline" 
                className="border-orange-200 text-orange-700 hover:bg-orange-100"
              >
                <FaFilter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button 
                onClick={() => handleExport('csv')} 
                variant="outline" 
                className="border-orange-200 text-orange-700 hover:bg-orange-100"
              >
                <FaFileExport className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button 
                onClick={() => handleExport('excel')} 
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
              >
                <FaDownload className="h-4 w-4 mr-2" />
                Export Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Transfer Transaction Table */}
      <Card className="border-orange-100 overflow-hidden neo-shadow relative">
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-400 via-amber-500 to-orange-400"></div>
        <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 pb-2">
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-amber-400 mr-3 shadow-sm">
              <FaExchangeAlt className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-orange-800">Riwayat Transfer</CardTitle>
              <CardDescription className="text-orange-600/70">
                {loading ? 'Memuat data transfer...' : `Menampilkan ${transfers.length} dari ${pagination.total} transfer`}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <FaSpinner className="h-8 w-8 text-orange-500 animate-spin mb-4" />
              <p className="text-gray-500">Memuat data transfer...</p>
            </div>
          ) : transfers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="p-4 rounded-full bg-orange-100 mb-4">
                <FaExchangeAlt className="h-8 w-8 text-orange-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Tidak ada data transfer</h3>
              <p className="text-gray-500 mb-4">Belum ada transaksi transfer yang tersedia</p>
              <Button 
                onClick={() => setFormOpen(true)}
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
              >
                <FaPlus className="h-4 w-4 mr-2" />
                Buat Transfer Baru
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-orange-50">
                  <TableRow>
                    <TableHead className="text-orange-900 font-medium">ID</TableHead>
                    <TableHead className="text-orange-900 font-medium">Tanggal</TableHead>
                    <TableHead className="text-orange-900 font-medium">Dari</TableHead>
                    <TableHead className="text-orange-900 font-medium">Ke</TableHead>
                    <TableHead className="text-orange-900 font-medium">Tipe</TableHead>
                    <TableHead className="text-orange-900 font-medium">Status</TableHead>
                    <TableHead className="text-orange-900 font-medium">Deskripsi</TableHead>
                    <TableHead className="text-orange-900 font-medium">Jumlah</TableHead>
                    <TableHead className="text-orange-900 font-medium text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transfers.map((transfer) => (
                    <TableRow key={transfer.id} className="hover:bg-orange-50/60">
                      <TableCell className="font-medium">{transfer.id}</TableCell>
                      <TableCell>{transfer.date}</TableCell>
                      <TableCell>{transfer.sourceAccount}</TableCell>
                      <TableCell>{transfer.destinationAccount}</TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={getTransferBadgeColor(transfer.type)}
                        >
                          {transfer.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={getStatusBadgeColor(transfer.status)}
                        >
                          {transfer.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{transfer.description}</TableCell>
                      <TableCell className="font-medium text-gray-800">
                        {formatCurrency(transfer.amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-orange-600">
                            <FaEye className="h-4 w-4" />
                          </Button>
                          {user?.role === 'ADMIN' || user?.role === 'MANAGER' ? (
                            <>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-blue-600">
                                <FaEdit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-red-600">
                                <FaTrash className="h-4 w-4" />
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          
          {!loading && transfers.length > 0 && (
            <div className="p-4 border-t border-orange-100">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      href="#"
                      onClick={() => pagination.page > 1 && setPagination({...pagination, page: pagination.page - 1})}
                      className={pagination.page <= 1 ? 'opacity-50 cursor-not-allowed' : ''}
                    />
                  </PaginationItem>
                  {[...Array(pagination.pages)].map((_, i) => (
                    <PaginationItem key={i}>
                      <Button
                        variant={pagination.page === i + 1 ? 'default' : 'outline'}
                        className={pagination.page === i + 1 ? 'bg-orange-500 hover:bg-orange-600' : ''}
                        onClick={() => setPagination({...pagination, page: i + 1})}
                      >
                        {i + 1}
                      </Button>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext 
                      href="#"
                      onClick={() => pagination.page < pagination.pages && setPagination({...pagination, page: pagination.page + 1})}
                      className={pagination.page >= pagination.pages ? 'opacity-50 cursor-not-allowed' : ''}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* New Transfer Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-orange-800">
              <div className="flex items-center">
                <FaExchangeAlt className="h-5 w-5 mr-2 text-orange-500" />
                Transfer Baru
              </div>
            </DialogTitle>
            <DialogDescription>
              Buat transfer dana antar rekening. Semua field wajib diisi.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmitTransfer}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Dari Rekening</label>
                <Select 
                  value={sourceAccountId}
                  onValueChange={setSourceAccountId}
                >
                  <SelectTrigger className="w-full border-orange-100">
                    <SelectValue placeholder="Pilih Rekening Sumber" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Pilih Rekening Sumber</SelectItem>
                    {accounts.map(account => (
                      <SelectItem key={`source-${account.id}`} value={account.id}>
                        {account.name} - {formatCurrency(account.balance)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex justify-center">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <FaLongArrowAltRight className="h-5 w-5 text-orange-500" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Ke Rekening</label>
                <Select 
                  value={destinationAccountId}
                  onValueChange={setDestinationAccountId}
                >
                  <SelectTrigger className="w-full border-orange-100">
                    <SelectValue placeholder="Pilih Rekening Tujuan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Pilih Rekening Tujuan</SelectItem>
                    {accounts.map(account => (
                      <SelectItem key={`dest-${account.id}`} value={account.id}>
                        {account.name} - {formatCurrency(account.balance)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Jumlah</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">Rp</span>
                  <Input 
                    type="text" 
                    className="pl-10 border-orange-100"
                    placeholder="0"
                    value={amount}
                    onChange={handleAmountChange}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Deskripsi (opsional)</label>
                <Input 
                  type="text" 
                  className="border-orange-100"
                  placeholder="Masukkan deskripsi transfer"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setFormOpen(false)}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="h-4 w-4 mr-2 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <FaExchangeAlt className="h-4 w-4 mr-2" />
                    Proses Transfer
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TransfersComponent;
