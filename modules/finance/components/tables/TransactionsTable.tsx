import React from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Pencil, Trash2, Eye, FileText, Download } from 'lucide-react';

interface Transaction {
  id: string;
  date: string | Date;
  description: string;
  referenceNumber?: string;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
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
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';
  notes?: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface TransactionsTableProps {
  transactions: Transaction[];
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
  onView?: (id: string) => void;
  onDownload?: (id: string) => void;
  isLoading?: boolean;
}

const getStatusBadge = (status: Transaction['status']) => {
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

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (date: string | Date) => {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'dd MMM yyyy', { locale: id });
  } catch (error) {
    return 'Invalid date';
  }
};

const formatTime = (date: string | Date) => {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    return format(d, 'HH:mm', { locale: id });
  } catch (error) {
    return '';
  }
};

export const TransactionsTable: React.FC<TransactionsTableProps> = ({
  transactions = [],
  onEdit,
  onDelete,
  onView,
  onDownload,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-gray-100 rounded-md animate-pulse" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Tidak ada transaksi</h3>
        <p className="mt-1 text-sm text-gray-500">
          Mulai dengan menambahkan transaksi baru.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tanggal</TableHead>
            <TableHead>Deskripsi</TableHead>
            <TableHead>Kategori</TableHead>
            <TableHead>Metode</TableHead>
            <TableHead className="text-right">Jumlah</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell className="whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {formatDate(transaction.date)}
                </div>
                <div className="text-xs text-gray-500">
                  {formatTime(transaction.date)}
                </div>
              </TableCell>
              <TableCell>
                <div className="font-medium">{transaction.description}</div>
                {transaction.referenceNumber && (
                  <div className="text-xs text-gray-500">
                    Ref: {transaction.referenceNumber}
                  </div>
                )}
              </TableCell>
              <TableCell>
                <div className="flex items-center">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      transaction.type === 'INCOME'
                        ? 'bg-green-100 text-green-800'
                        : transaction.type === 'EXPENSE'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {transaction.type === 'INCOME' 
                      ? 'Pemasukan' 
                      : transaction.type === 'EXPENSE' 
                      ? 'Pengeluaran' 
                      : 'Transfer'}
                  </span>
                </div>
                {transaction.category && (
                  <div className="text-sm text-gray-900 mt-1">
                    {transaction.category.name}
                  </div>
                )}
              </TableCell>
              <TableCell>
                {transaction.paymentMethod && (
                  <div className="text-sm text-gray-900">
                    {transaction.paymentMethod.name}
                  </div>
                )}
              </TableCell>
              <TableCell className="text-right">
                <span
                  className={`font-medium ${
                    transaction.type === 'INCOME'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {transaction.type === 'EXPENSE' ? '-' : ''}
                  {formatCurrency(Math.abs(transaction.amount))}
                </span>
              </TableCell>
              <TableCell>
                {transaction.status && getStatusBadge(transaction.status)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end space-x-1">
                  {onView && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onView(transaction.id)}
                          >
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">Lihat detail</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Lihat detail</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  
                  {onEdit && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onEdit(transaction)}
                          >
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Edit</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  
                  {onDelete && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => onDelete(transaction.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Hapus</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Hapus</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  
                  {onDownload && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onDownload(transaction.id)}
                          >
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Unduh</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Unduh bukti</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default TransactionsTable;
