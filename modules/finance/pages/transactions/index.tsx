import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icons } from '@/components/icons';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { TransactionsTable } from '../components/tables/TransactionsTable';
import { financeService } from '@/services/finance.service';

type TransactionType = 'ALL' | 'INCOME' | 'EXPENSE' | 'TRANSFER';
type TransactionStatus = 'ALL' | 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';

export default function TransactionsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  
  // State for filters
  const [search, setSearch] = useState('');
  const [type, setType] = useState<TransactionType>('ALL');
  const [status, setStatus] = useState<TransactionStatus>('ALL');
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  
  // State for pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // State for data
  const [transactions, setTransactions] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch transactions
  const fetchTransactions = async () => {
    if (!session?.user?.tenantId) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const params: any = {
        page,
        limit: pageSize,
        orderBy: 'date',
        orderDir: 'DESC',
      };
      
      if (search) params.search = search;
      if (type !== 'ALL') params.type = type;
      if (status !== 'ALL') params.status = status;
      if (startDate) params.startDate = startDate.toISOString();
      if (endDate) params.endDate = endDate.toISOString();
      
      const response = await financeService.getTransactions(params);
      
      setTransactions(response.data || []);
      setTotalItems(response.pagination?.total || 0);
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setError('Gagal memuat data transaksi. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data when filters or pagination changes
  useEffect(() => {
    fetchTransactions();
  }, [search, type, status, startDate, endDate, page, pageSize, session]);

  // Handle row click
  const handleRowClick = (transaction: any) => {
    router.push(`/finance/transactions/${transaction.id}`);
  };

  // Handle new transaction
  const handleNewTransaction = () => {
    router.push('/finance/transactions/new');
  };

  // Handle export
  const handleExport = () => {
    // TODO: Implement export functionality
    alert('Fitur ekspor akan segera hadir!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Daftar Transaksi</h1>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Icons.download className="mr-2 h-4 w-4" />
            Ekspor
          </Button>
          <Button size="sm" onClick={handleNewTransaction}>
            <Icons.plus className="mr-2 h-4 w-4" />
            Transaksi Baru
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Pencarian</label>
              <Input
                placeholder="Cari transaksi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Jenis</label>
              <Select 
                value={type} 
                onValueChange={(value) => setType(value as TransactionType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis transaksi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Semua Jenis</SelectItem>
                  <SelectItem value="INCOME">Pemasukan</SelectItem>
                  <SelectItem value="EXPENSE">Pengeluaran</SelectItem>
                  <SelectItem value="TRANSFER">Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select 
                value={status} 
                onValueChange={(value) => setStatus(value as TransactionStatus)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Semua Status</SelectItem>
                  <SelectItem value="PENDING">Menunggu</SelectItem>
                  <SelectItem value="COMPLETED">Selesai</SelectItem>
                  <SelectItem value="CANCELLED">Dibatalkan</SelectItem>
                  <SelectItem value="REFUNDED">Dikembalikan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Tanggal</label>
              <div className="flex space-x-2">
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date || undefined)}
                  selectsStart
                  startDate={startDate}
                  endDate={endDate}
                  placeholderText="Dari tanggal"
                  className="w-full"
                />
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date || undefined)}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  minDate={startDate}
                  placeholderText="Sampai tanggal"
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Daftar Transaksi</CardTitle>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">
              {totalItems} transaksi ditemukan
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <TransactionsTable 
            transactions={transactions} 
            onView={handleRowClick}
            isLoading={isLoading}
          />
          
          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              Menampilkan {Math.min(pageSize, transactions.length)} dari {totalItems} transaksi
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => p + 1)}
                disabled={page * pageSize >= totalItems}
              >
                Selanjutnya
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
