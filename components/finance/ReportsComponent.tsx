import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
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
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter 
} from '../../components/ui/dialog';
import { 
  FaSearch, FaFilter, FaDownload, FaPlus, FaEye, FaEdit, FaTrash,
  FaUniversity, FaWallet, FaExclamationTriangle, FaFileExport
} from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatters';
import TransferModal from "./TransferModal";

const TransfersComponent: React.FC = () => {
  // ==== Dummy Types & Data ====
  type Transfer = {
    id: string;
    date: string;
    sourceAccount: string;
    destinationAccount: string;
    type: string;
    status: string;
    description: string;
    amount: number;
  };

  type TransferAccount = {
    id: string;
    name: string;
    type: string;
    balance: number;
  };

  type TransferFilter = {
    type: string;
    startDate: string;
    endDate: string;
    status: string;
  };

  const user = { id: "U-001", name: "Admin", role: "ADMIN", branchId: "BR-001" };

  const [accounts] = useState<TransferAccount[]>([
    { id: "A-001", name: "Bank BCA", type: "Bank", balance: 5000000 },
    { id: "A-002", name: "Kas Kecil", type: "Cash", balance: 1200000 },
  ]);

  const [transfers] = useState<Transfer[]>([
    {
      id: "T-1001",
      date: "2025-09-20",
      sourceAccount: "Bank BCA",
      destinationAccount: "Kas Kecil",
      type: "Transfer",
      status: "Completed",
      description: "Pindah saldo operasional",
      amount: 2000000,
    },
    {
      id: "T-1002",
      date: "2025-09-21",
      sourceAccount: "Kas Kecil",
      destinationAccount: "Bank BCA",
      type: "Deposit",
      status: "Pending",
      description: "Setoran harian",
      amount: 1000000,
    },
  ]);

  const [loading] = useState<boolean>(false);
  const [error] = useState<string | null>(null);

  // Form state for new transfer
  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [sourceAccountId, setSourceAccountId] = useState<string>('');
  const [destinationAccountId, setDestinationAccountId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Search and filter state
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filters] = useState<TransferFilter>({
    type: '',
    startDate: '',
    endDate: '',
    status: ''
  });

  // Pagination state
  const [pagination] = useState({
    page: 1,
    limit: 10,
    total: 2,
    pages: 1
  });

  // Dummy handlers
  const handleSearch = () => {};
  const handleSubmitTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Dummy transfer berhasil ditambahkan (mock)');
    setFormOpen(false);
  };
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value) {
      const formattedValue = Number(value).toLocaleString('id-ID');
      setAmount(formattedValue);
    } else {
      setAmount('');
    }
  };
  const handleExport = async (format: 'csv' | 'excel') => {
    toast.success(`Export dummy ${format} berhasil (mock)`);
  };

  const getTransferBadgeColor = (type: string) => {
    switch (type) {
      case 'Deposit': return 'bg-green-50 text-green-700 border-green-200';
      case 'Withdrawal': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Transfer': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-orange-50 text-orange-700 border-orange-200';
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-50 text-green-700 border-green-200';
      case 'Pending': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Failed': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };
  
  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'Bank': return <FaUniversity className="h-4 w-4 text-orange-500" />;
      case 'Cash': return <FaWallet className="h-4 w-4 text-orange-500" />;
      default: return <FaWallet className="h-4 w-4 text-orange-500" />;
    }
  };

  // ==== RENDER ====
  return (
    <div className="space-y-8">
      {/* Header */}
      {/* <div className="flex items-center mb-6">
        <div className="h-8 w-1.5 bg-gradient-to-b from-orange-400 to-amber-500 rounded-full mr-3"></div>
        <h2 className="text-xl font-bold text-gray-800">Transfer Dana</h2>
      </div> */}

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
          <FaExclamationTriangle className="h-5 w-5 text-red-500 mr-2" />
          <span>{error}</span>
        </div>
      )}

      {/* Balance cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {accounts.map((account) => (
          <Card key={account.id} className="shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">{account.name}</CardTitle>
              {getAccountIcon(account.type)}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-800">{formatCurrency(account.balance)}</div>
              <p className="text-xs text-gray-500">{account.type}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Action bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Input
              type="text"
              placeholder="Cari transfer..."
              className="pl-8 pr-4 py-2 w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FaSearch className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          </div>
          <Button variant="outline" className="gap-2">
            <FaFilter className="h-4 w-4" /> Filter
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() =>{setFormOpen(true);setFormMode('create')}} className="bg-orange-500 hover:bg-orange-600 text-white gap-2">
            <FaPlus className="h-4 w-4" /> Transfer Baru
          </Button>
          <Button onClick={() => handleExport('csv')} variant="outline" className="gap-2">
            <FaFileExport className="h-4 w-4" /> Export CSV
          </Button>
          <Button onClick={() => handleExport('excel')} variant="outline" className="gap-2">
            <FaDownload className="h-4 w-4" /> Export Excel
          </Button>
        </div>
      </div>

      {/* New Transfer Modal */}
      <TransferModal 
        open={formOpen}
        initialData={formMode === 'edit' ? {
          tanggal: "2025-09-25",
          sumber: "Bank BCA",
          tujuan: "Kas Kecil",
          jenis: "Transfer",
          status: "Pending",
          jumlah: "2,000,000",
        } : undefined}
        onClose={() => setFormOpen(false)}
        onSave={()=> {}}
      />

      {/* Transfers table */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Riwayat Transfer</CardTitle>
          <CardDescription>Daftar transaksi transfer dana</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Sumber</TableHead>
                <TableHead>Tujuan</TableHead>
                <TableHead>Jenis</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Jumlah</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transfers.map((transfer) => (
                <TableRow key={transfer.id}>
                  <TableCell>{transfer.date}</TableCell>
                  <TableCell>{transfer.sourceAccount}</TableCell>
                  <TableCell>{transfer.destinationAccount}</TableCell>
                  <TableCell>
                    <Badge className={getTransferBadgeColor(transfer.type)}>{transfer.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusBadgeColor(transfer.status)}>{transfer.status}</Badge>
                  </TableCell>
                  <TableCell>{formatCurrency(transfer.amount)}</TableCell>
                  <TableCell className="flex gap-2">
                    <Button size="sm" variant="outline"><FaEye /></Button>
                    <Button size="sm" variant="outline" onClick={() => {setFormOpen(true); setFormMode('edit')}}><FaEdit /></Button>
                    <Button size="sm" variant="outline" className="text-red-500"><FaTrash /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default TransfersComponent;
