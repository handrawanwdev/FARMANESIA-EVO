import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { financeService } from '@/services/finance.service';

type TransactionStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';
type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER';

interface Transaction {
  id: string;
  date: string;
  description: string;
  referenceNumber?: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  notes?: string;
  category?: {
    id: string;
    name: string;
  };
  paymentMethod?: {
    id: string;
    name: string;
  };
  account?: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
    email: string;
  };
}

export default function TransactionDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data: session } = useSession();
  
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    return format(new Date(dateString), 'EEEE, d MMMM yyyy', { locale: id });
  };

  // Format time
  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm', { locale: id });
  };

  // Get status badge
  const getStatusBadge = (status: TransactionStatus) => {
    const statusMap = {
      COMPLETED: { label: 'Selesai', variant: 'default' as const },
      PENDING: { label: 'Menunggu', variant: 'secondary' as const },
      CANCELLED: { label: 'Dibatalkan', variant: 'destructive' as const },
      REFUNDED: { label: 'Dikembalikan', variant: 'outline' as const },
    };

    const { label, variant } = statusMap[status] || { label: status, variant: 'outline' as const };
    
    return (
      <Badge variant={variant} className="capitalize">
        {label}
      </Badge>
    );
  };

  // Get type label
  const getTypeLabel = (type: TransactionType) => {
    const typeMap = {
      INCOME: 'Pemasukan',
      EXPENSE: 'Pengeluaran',
      TRANSFER: 'Transfer',
    };
    
    return typeMap[type] || type;
  };

  // Get type color
  const getTypeColor = (type: TransactionType) => {
    return type === 'INCOME' 
      ? 'text-green-600' 
      : type === 'EXPENSE' 
      ? 'text-red-600' 
      : 'text-blue-600';
  };

  // Fetch transaction details
  useEffect(() => {
    const fetchTransaction = async () => {
      if (!id || !session?.user?.tenantId) return;
      
      try {
        setIsLoading(true);
        setError(null);
        
        const data = await financeService.getTransactionById(id as string);
        setTransaction(data);
      } catch (err) {
        console.error('Error fetching transaction:', err);
        setError('Gagal memuat detail transaksi. Silakan coba lagi.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransaction();
  }, [id, session]);

  // Handle back
  const handleBack = () => {
    router.push('/finance/transactions');
  };

  // Handle edit
  const handleEdit = () => {
    if (transaction) {
      router.push(`/finance/transactions/${transaction.id}/edit`);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!transaction) return;
    
    if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
      try {
        await financeService.deleteTransaction(transaction.id);
        router.push('/finance/transactions');
      } catch (err) {
        console.error('Error deleting transaction:', err);
        alert('Gagal menghapus transaksi. Silakan coba lagi.');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Icons.spinner className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <Button onClick={handleBack}>
          <Icons.arrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Daftar Transaksi
        </Button>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Transaksi tidak ditemukan</p>
        <Button onClick={handleBack}>
          <Icons.arrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Daftar Transaksi
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleBack}
            className="h-8 w-8"
          >
            <Icons.arrowLeft className="h-4 w-4" />
            <span className="sr-only">Kembali</span>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Detail Transaksi</h1>
            <p className="text-sm text-muted-foreground">
              ID: {transaction.id}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={handleDelete}
          >
            <Icons.trash2 className="mr-2 h-4 w-4" />
            Hapus
          </Button>
          <Button 
            size="sm"
            onClick={handleEdit}
          >
            <Icons.pencil className="mr-2 h-4 w-4" />
            Edit
          </Button>
        </div>
      </div>

      {/* Transaction Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Informasi Transaksi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Tanggal</span>
                  <span className="text-sm font-medium">
                    {formatDate(transaction.date)}, {formatTime(transaction.date)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Jenis</span>
                  <span className="text-sm font-medium">
                    {getTypeLabel(transaction.type)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Kategori</span>
                  <span className="text-sm font-medium">
                    {transaction.category?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Metode Pembayaran</span>
                  <span className="text-sm font-medium">
                    {transaction.paymentMethod?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Rekening</span>
                  <span className="text-sm font-medium">
                    {transaction.account?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <span className="text-sm font-medium">
                    {getStatusBadge(transaction.status)}
                  </span>
                </div>
                {transaction.referenceNumber && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Nomor Referensi</span>
                    <span className="text-sm font-medium">
                      {transaction.referenceNumber}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {transaction.notes && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Catatan</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-line">{transaction.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Amount & Actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Jumlah</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-center">
                <span className={getTypeColor(transaction.type)}>
                  {transaction.type === 'EXPENSE' ? '-' : ''}
                  {formatCurrency(Math.abs(transaction.amount))}
                </span>
              </div>
              <p className="text-sm text-center text-muted-foreground mt-2">
                {transaction.description}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Informasi Tambahan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Dibuat Pada</p>
                <p className="text-sm font-medium">
                  {formatDate(transaction.createdAt)}, {formatTime(transaction.createdAt)}
                </p>
                {transaction.createdBy && (
                  <p className="text-xs text-muted-foreground">
                    Oleh: {transaction.createdBy.name} ({transaction.createdBy.email})
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Diperbarui Pada</p>
                <p className="text-sm font-medium">
                  {formatDate(transaction.updatedAt)}, {formatTime(transaction.updatedAt)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
