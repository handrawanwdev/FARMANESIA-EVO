import type { NextApiRequest, NextApiResponse } from 'next';

export interface LedgerEntry {
  id: string;
  date: string;
  referenceNumber: string;
  description: string;
  account: string;
  debit: number;
  credit: number;
  invoiceId?: string;
  transactionType?: string;
  documentNumber?: string;
  accountCode?: string;
  branchId?: string;
  status?: 'verified' | 'pending' | 'rejected';
}

export interface PharmacyInfo {
  name: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  taxId: string;
}

export interface BranchInfo {
  id: string;
  name: string;
  address: string;
  phone: string;
  manager: string;
}

export interface LedgerData {
  pharmacyInfo: PharmacyInfo;
  branchInfo: BranchInfo;
  entries: LedgerEntry[];
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<LedgerData | { error: string }>
) {
  // Get query parameters
  const { 
    startDate, 
    endDate, 
    branchId = 'all', 
    account = 'all', 
    searchText = ''
  } = req.query;

  try {
    // Mock pharmacy info
    const pharmacyInfo: PharmacyInfo = {
      name: 'Apotek Farmanesia',
      logoUrl: '/images/logo.png',
      address: 'Jl. Farmasi No. 123, Jakarta Selatan',
      phone: '(021) 123-4567',
      email: 'info@farmanesia.co.id',
      website: 'www.farmanesia.co.id',
      taxId: 'ID-12345-6789-0000'
    };

    // Mock branches
    const branches: BranchInfo[] = [
      {
        id: 'branch1',
        name: 'Cabang Pusat',
        address: 'Jl. Farmasi No. 123, Jakarta Selatan',
        phone: '(021) 123-4567',
        manager: 'Dr. Budi Santoso'
      },
      {
        id: 'branch2',
        name: 'Cabang Timur',
        address: 'Jl. Damai No. 45, Jakarta Timur',
        phone: '(021) 765-4321',
        manager: 'Dr. Siti Rahayu'
      },
      {
        id: 'branch3',
        name: 'Cabang Barat',
        address: 'Jl. Sejahtera No. 78, Jakarta Barat',
        phone: '(021) 987-6543',
        manager: 'Dr. Andi Wijaya'
      }
    ];

    // Mock ledger entries data 
    const mockLedgerEntries: LedgerEntry[] = [
      {
        id: "JRN-2025-001",
        date: "15 Mar 2025",
        referenceNumber: "TRX-001",
        description: "Pembayaran faktur pembelian",
        account: "Hutang Dagang",
        accountCode: "2-1100",
        debit: 2000000,
        credit: 0,
        branchId: 'branch1',
        status: "verified"
      },
      {
        id: "JRN-2025-001",
        date: "15 Mar 2025",
        referenceNumber: "TRX-001",
        description: "Pembayaran faktur pembelian",
        account: "Kas",
        accountCode: "1-1100",
        debit: 0,
        credit: 2000000,
        branchId: 'branch1',
        status: "verified"
      },
      {
        id: "JRN-2025-002",
        date: "16 Mar 2025",
        referenceNumber: "TRX-002",
        description: "Penjualan tunai",
        account: "Kas",
        accountCode: "1-1100",
        debit: 1500000,
        credit: 0,
        branchId: 'branch2',
        status: "verified"
      },
      {
        id: "JRN-2025-002",
        date: "16 Mar 2025",
        referenceNumber: "TRX-002",
        description: "Penjualan tunai",
        account: "Pendapatan Penjualan",
        accountCode: "4-1000",
        debit: 0,
        credit: 1500000,
        branchId: 'branch2',
        status: "verified"
      },
      {
        id: "JRN-2025-003",
        date: "17 Mar 2025",
        referenceNumber: "TRX-003",
        description: "Pembayaran gaji karyawan",
        account: "Beban Gaji",
        accountCode: "5-1000",
        debit: 3000000,
        credit: 0,
        branchId: 'branch1',
        status: "pending"
      },
      {
        id: "JRN-2025-003",
        date: "17 Mar 2025",
        referenceNumber: "TRX-003",
        description: "Pembayaran gaji karyawan",
        account: "Kas",
        accountCode: "1-1100",
        debit: 0,
        credit: 3000000,
        branchId: 'branch1',
        status: "pending"
      },
      {
        id: "JRN-2025-004",
        date: "20 Mar 2025",
        referenceNumber: "TRX-004",
        description: "Pembelian perlengkapan kantor",
        account: "Perlengkapan Kantor",
        accountCode: "1-2100",
        debit: 500000,
        credit: 0,
        branchId: 'branch3',
        status: "verified"
      },
      {
        id: "JRN-2025-004",
        date: "20 Mar 2025",
        referenceNumber: "TRX-004",
        description: "Pembelian perlengkapan kantor",
        account: "Kas",
        accountCode: "1-1100",
        debit: 0,
        credit: 500000,
        branchId: 'branch3',
        status: "verified"
      }
    ];

    // Apply filters
    let filteredEntries = [...mockLedgerEntries];
    
    // Filter by date
    if (startDate && endDate) {
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      end.setHours(23, 59, 59, 999); // End of day
      
      filteredEntries = filteredEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= start && entryDate <= end;
      });
    }
    
    // Filter by branch
    if (branchId && branchId !== 'all') {
      filteredEntries = filteredEntries.filter(entry => entry.branchId === branchId);
    }
    
    // Filter by account
    if (account && account !== 'all') {
      filteredEntries = filteredEntries.filter(entry => entry.account === account);
    }
    
    // Filter by search text
    if (searchText) {
      const searchLower = (searchText as string).toLowerCase();
      filteredEntries = filteredEntries.filter(entry => 
        entry.description.toLowerCase().includes(searchLower) ||
        entry.referenceNumber.toLowerCase().includes(searchLower) ||
        entry.account.toLowerCase().includes(searchLower) ||
        entry.id.toLowerCase().includes(searchLower)
      );
    }

    // Get branch info
    const selectedBranch = branchId !== 'all' 
      ? branches.find(b => b.id === branchId) 
      : { 
          id: 'all', 
          name: 'Semua Cabang', 
          address: 'Jl. Farmasi No. 123, Jakarta Selatan', 
          phone: '(021) 123-4567',
          manager: 'Manajemen Pusat'
        };

    res.status(200).json({
      pharmacyInfo,
      branchInfo: selectedBranch as BranchInfo,
      entries: filteredEntries
    });
  } catch (error) {
    console.error('Error fetching ledger data:', error);
    res.status(500).json({ error: 'Failed to fetch ledger data' });
  }
}
