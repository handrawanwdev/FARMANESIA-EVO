import type { NextApiRequest, NextApiResponse } from 'next';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  account: string;
  reference: string;
  status: 'completed' | 'pending' | 'failed';
  createdBy: string;
  attachments?: string[];
  notes?: string;
  branchId?: string;
  branchName?: string;
}

// Mock data for transactions
const mockTransactions: Transaction[] = [
  {
    id: "TRX-2025-001",
    date: "15 Mar 2025",
    description: "Pembayaran faktur pembelian",
    amount: 2000000,
    type: "expense",
    category: "Supplier",
    account: "Kas Bank",
    reference: "INV-2025-001",
    status: "completed",
    createdBy: "Ahmad Riyadi",
    notes: "Pembayaran untuk faktur pembelian dari PT. Pharma Utama",
    branchId: "branch1",
    branchName: "Cabang Pusat"
  },
  {
    id: "TRX-2025-002",
    date: "16 Mar 2025",
    description: "Penjualan tunai",
    amount: 1500000,
    type: "income",
    category: "Penjualan",
    account: "Kas",
    reference: "POS-2025-001",
    status: "completed",
    createdBy: "Siti Aminah",
    branchId: "branch2",
    branchName: "Cabang Timur"
  },
  {
    id: "TRX-2025-003",
    date: "17 Mar 2025",
    description: "Pembayaran gaji karyawan",
    amount: 3000000,
    type: "expense",
    category: "Gaji",
    account: "Kas Bank",
    reference: "PAY-2025-001",
    status: "completed",
    createdBy: "Budi Santoso",
    branchId: "branch1",
    branchName: "Cabang Pusat"
  },
  {
    id: "TRX-2025-004",
    date: "20 Mar 2025",
    description: "Pembelian perlengkapan kantor",
    amount: 500000,
    type: "expense",
    category: "Operasional",
    account: "Kas",
    reference: "PO-2025-006",
    status: "completed",
    createdBy: "Dewi Puspita",
    branchId: "branch3",
    branchName: "Cabang Barat"
  },
  {
    id: "TRX-2025-005",
    date: "22 Mar 2025",
    description: "Pembayaran tagihan listrik",
    amount: 750000,
    type: "expense",
    category: "Utilitas",
    account: "Kas",
    reference: "UTIL-2025-001",
    status: "completed",
    createdBy: "Budi Santoso",
    branchId: "branch1",
    branchName: "Cabang Pusat"
  },
  {
    id: "TRX-2025-006",
    date: "23 Mar 2025",
    description: "Penjualan resep",
    amount: 2250000,
    type: "income",
    category: "Penjualan",
    account: "Kas",
    reference: "POS-2025-002",
    status: "completed",
    createdBy: "Rahmat Hidayat",
    branchId: "branch1",
    branchName: "Cabang Pusat"
  },
  {
    id: "TRX-2025-007",
    date: "25 Mar 2025",
    description: "Transfer ke rekening operasional",
    amount: 5000000,
    type: "transfer",
    category: "Transfer",
    account: "Kas Bank",
    reference: "TRF-2025-001",
    status: "completed",
    createdBy: "Ahmad Riyadi",
    notes: "Transfer dana untuk operasional mingguan",
    branchId: "branch1",
    branchName: "Cabang Pusat"
  },
  {
    id: "TRX-2025-008",
    date: "26 Mar 2025",
    description: "Pembayaran sewa gedung",
    amount: 3500000,
    type: "expense",
    category: "Sewa",
    account: "Kas Bank",
    reference: "RENT-2025-001",
    status: "pending",
    createdBy: "Budi Santoso",
    branchId: "branch2",
    branchName: "Cabang Timur"
  },
  {
    id: "TRX-2025-009",
    date: "28 Mar 2025",
    description: "Penjualan layanan konsultasi",
    amount: 1750000,
    type: "income",
    category: "Jasa",
    account: "Kas",
    reference: "SRV-2025-001",
    status: "completed",
    createdBy: "Siti Aminah",
    branchId: "branch3",
    branchName: "Cabang Barat"
  },
  {
    id: "TRX-2025-010",
    date: "29 Mar 2025",
    description: "Pembayaran pajak bulanan",
    amount: 1250000,
    type: "expense",
    category: "Pajak",
    account: "Kas Bank",
    reference: "TAX-2025-001",
    status: "completed",
    createdBy: "Ahmad Riyadi",
    branchId: "branch1",
    branchName: "Cabang Pusat"
  }
];

// Data untuk kategori transaksi
export const transactionCategories = {
  income: [
    "Penjualan",
    "Jasa",
    "Investasi",
    "Piutang",
    "Lain-lain"
  ],
  expense: [
    "Supplier",
    "Gaji",
    "Operasional",
    "Utilitas",
    "Sewa",
    "Pajak",
    "Peralatan",
    "Perlengkapan",
    "Lain-lain"
  ],
  transfer: [
    "Transfer",
    "Setor Tunai",
    "Tarik Tunai"
  ]
};

// Data untuk rekening
export const accounts = [
  {
    id: "acc1",
    name: "Kas",
    type: "cash",
    balance: 15670000,
    code: "1-1100"
  },
  {
    id: "acc2",
    name: "Kas Bank",
    type: "bank",
    balance: 83450000,
    code: "1-1200",
    bankName: "Bank Mandiri",
    accountNumber: "126-00-0123456-0"
  },
  {
    id: "acc3",
    name: "Kas Kecil",
    type: "cash",
    balance: 3500000,
    code: "1-1110"
  },
  {
    id: "acc4",
    name: "Bank BCA",
    type: "bank",
    balance: 47500000,
    code: "1-1210",
    bankName: "Bank Central Asia",
    accountNumber: "8730456129"
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<
    { 
      transactions: Transaction[]; 
      categories?: typeof transactionCategories;
      accounts?: typeof accounts;
      total?: number;
    } | 
    { error: string }
  >
) {
  const { method } = req;
  
  switch (method) {
    case 'GET':
      try {
        // Get query parameters for filtering
        const { 
          type, 
          category, 
          account,
          search,
          startDate,
          endDate,
          branchId,
          status,
          sortBy = 'date',
          sortOrder = 'desc',
          page = '1',
          limit = '10',
          includeCategories = 'false',
          includeAccounts = 'false'
        } = req.query;
        
        let filteredTransactions = [...mockTransactions];
        
        // Apply filters
        if (type) {
          filteredTransactions = filteredTransactions.filter(trx => trx.type === type);
        }
        
        if (category) {
          filteredTransactions = filteredTransactions.filter(trx => 
            trx.category.toLowerCase() === String(category).toLowerCase());
        }
        
        if (account) {
          filteredTransactions = filteredTransactions.filter(trx => 
            trx.account.toLowerCase() === String(account).toLowerCase());
        }
        
        if (branchId) {
          filteredTransactions = filteredTransactions.filter(trx => trx.branchId === branchId);
        }
        
        if (status) {
          filteredTransactions = filteredTransactions.filter(trx => trx.status === status);
        }
        
        if (search) {
          const searchTerm = String(search).toLowerCase();
          filteredTransactions = filteredTransactions.filter(trx => 
            trx.id.toLowerCase().includes(searchTerm) ||
            trx.description.toLowerCase().includes(searchTerm) ||
            trx.reference.toLowerCase().includes(searchTerm)
          );
        }
        
        if (startDate && endDate) {
          const start = new Date(String(startDate));
          const end = new Date(String(endDate));
          
          filteredTransactions = filteredTransactions.filter(trx => {
            const trxDate = new Date(trx.date);
            return trxDate >= start && trxDate <= end;
          });
        }
        
        // Save total count before pagination
        const total = filteredTransactions.length;
        
        // Apply sorting
        filteredTransactions.sort((a, b) => {
          const sortField = String(sortBy);
          
          if (sortField === 'date') {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            
            return sortOrder === 'asc' ? 
              dateA.getTime() - dateB.getTime() : 
              dateB.getTime() - dateA.getTime();
          }
          
          if (sortField === 'amount') {
            return sortOrder === 'asc' ? 
              a.amount - b.amount : 
              b.amount - a.amount;
          }
          
          if (sortField === 'description') {
            return sortOrder === 'asc' ? 
              a.description.localeCompare(b.description) : 
              b.description.localeCompare(a.description);
          }
          
          return 0;
        });
        
        // Apply pagination
        const pageNum = parseInt(page as string, 10);
        const limitNum = parseInt(limit as string, 10);
        const startIndex = (pageNum - 1) * limitNum;
        const endIndex = startIndex + limitNum;
        
        const paginatedTransactions = filteredTransactions.slice(startIndex, endIndex);
        
        // Prepare response data
        const responseData: {
          transactions: Transaction[];
          categories?: typeof transactionCategories;
          accounts?: typeof accounts;
          total: number;
        } = {
          transactions: paginatedTransactions,
          total
        };
        
        // Include categories if requested
        if (includeCategories === 'true') {
          responseData.categories = transactionCategories;
        }
        
        // Include accounts if requested
        if (includeAccounts === 'true') {
          responseData.accounts = accounts;
        }
        
        res.status(200).json(responseData);
      } catch (error) {
        console.error('Error fetching transactions:', error);
        res.status(500).json({ error: 'Failed to fetch transactions' });
      }
      break;
      
    default:
      res.setHeader('Allow', ['GET']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
