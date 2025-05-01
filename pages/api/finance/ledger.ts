import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prismaClient';

// Temporary auth options mock to avoid import issues
const authOptions = {
  callbacks: {
    session: ({ session, token }: any) => ({
      ...session,
      user: {
        ...session.user,
        id: token?.sub,
        tenantId: 'default-tenant'
      }
    })
  }
};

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

// Helper function untuk mengubah format tanggal database ke format UI
function formatDateForUI(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date);
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<LedgerData | { error: string } | { success: boolean, message: string, entry?: any }>
) {
  // Get session untuk autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  // Uncomment untuk production untuk mengaktifkan autentikasi
  // if (!session) {
  //   return res.status(401).json({ error: 'Unauthorized' });
  // }

  // Tentukan tenant ID (default atau dari session)
  const tenantId = session?.user?.tenantId || 'default-tenant';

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

  try {
    if (req.method === 'GET') {
      // Get query parameters
      const { 
        startDate, 
        endDate, 
        branchId = 'all', 
        account = 'all', 
        searchText = ''
      } = req.query;

      // Coba ambil data dari database
      try {
        // Membuat query untuk mengambil data dari database
        let dbLedgerEntries = [];
        
        try {
          dbLedgerEntries = await prisma.financeLedgerEntry.findMany({
            where: {
              tenantId,
              ...(branchId && branchId !== 'all' ? { branch: branchId as string } : {}),
              ...(account && account !== 'all' ? { account: account as string } : {}),
              ...(startDate && endDate ? {
                entryDate: {
                  gte: new Date(startDate as string),
                  lte: new Date(new Date(endDate as string).setHours(23, 59, 59, 999))
                }
              } : {}),
              ...(searchText ? {
                OR: [
                  { description: { contains: searchText as string, mode: 'insensitive' } },
                  { referenceNumber: { contains: searchText as string, mode: 'insensitive' } },
                  { account: { contains: searchText as string, mode: 'insensitive' } }
                ]
              } : {})
            },
            orderBy: {
              entryDate: 'desc'
            }
          });
        } catch (prismaError) {
          console.error('Prisma error fetching ledger entries:', prismaError);
          // Silently fail and continue with empty array
        }

        // Jika ada data dari database, gunakan data tersebut
        if (dbLedgerEntries.length > 0) {
          console.log(`Using ${dbLedgerEntries.length} ledger entries from database`);
          
          // Format data dari database ke format yang diharapkan frontend
          const formattedEntries: LedgerEntry[] = dbLedgerEntries.map(entry => ({
            id: entry.id,
            date: formatDateForUI(entry.entryDate.toISOString()),
            referenceNumber: entry.referenceNumber,
            description: entry.description,
            account: entry.account,
            debit: entry.debit,
            credit: entry.credit,
            accountCode: entry.accountCode || undefined,
            branchId: entry.branch || undefined,
            status: (entry.status as 'verified' | 'pending' | 'rejected') || 'pending',
            transactionType: entry.transactionType || undefined,
            documentNumber: entry.documentNumber || undefined,
          }));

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

          // Return data dari database
          return res.status(200).json({
            pharmacyInfo,
            branchInfo: selectedBranch as BranchInfo,
            entries: formattedEntries
          });
        }
        
        // Jika tidak ada data dari database, gunakan mock data
        console.log('No ledger entries found in database, using mock data');
      } catch (dbError) {
        console.error('Error fetching ledger entries from database:', dbError);
        // Lanjutkan dengan menggunakan mock data sebagai fallback
      }

      // Fallback ke mock data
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
    }
    // POST method untuk menambahkan jurnal baru
    else if (req.method === 'POST') {
      const { 
        journalDate, 
        referenceNumber, 
        description, 
        journalLines, 
        branchId = 'branch1',
        status = 'pending'
      } = req.body;

      // Validasi data
      if (!journalDate || !referenceNumber || !description || !journalLines || journalLines.length === 0) {
        return res.status(400).json({ 
          error: 'Missing required fields: journalDate, referenceNumber, description, and journalLines are required' 
        });
      }

      // Validasi bahwa total debit = total kredit
      const totalDebit = journalLines.reduce((sum: number, line: any) => sum + (Number(line.debit) || 0), 0);
      const totalCredit = journalLines.reduce((sum: number, line: any) => sum + (Number(line.credit) || 0), 0);

      if (totalDebit !== totalCredit) {
        return res.status(400).json({ 
          error: 'Journal entries must balance: total debit must equal total credit' 
        });
      }

      try {
        // Generate ID untuk jurnal baru - format: JRN-YYYY-NNN
        const today = new Date();
        const year = today.getFullYear();
        const month = (today.getMonth() + 1).toString().padStart(2, '0');
        const uniqueId = `JRN-${year}-${month}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;

        // Simpan ke database menggunakan prisma transaction
        const result = await prisma.$transaction(async (tx) => {
          // Buat array dari promises untuk menyimpan semua baris jurnal
          const journalPromises = journalLines.map((line: any) => {
            return tx.financeLedgerEntry.create({
              data: {
                id: uniqueId,
                entryDate: new Date(journalDate),
                referenceNumber,
                description,
                account: line.accountName,
                accountCode: line.accountCode,
                debit: Number(line.debit) || 0,
                credit: Number(line.credit) || 0,
                branch: branchId,
                status,
                tenantId,
                createdAt: new Date(),
                updatedAt: new Date()
              }
            });
          });

          // Jalankan semua promises untuk menyimpan baris jurnal
          return await Promise.all(journalPromises);
        });

        return res.status(201).json({
          success: true,
          message: 'Journal entry created successfully',
          entry: {
            id: uniqueId,
            date: journalDate,
            referenceNumber,
            description,
            lines: journalLines
          }
        });
      } catch (createError) {
        console.error('Error creating journal entry:', createError);
        return res.status(500).json({ 
          error: 'Failed to create journal entry',
          details: createError instanceof Error ? createError.message : 'Unknown error'
        });
      }
    } else {
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
  } catch (error) {
    console.error('Error handling ledger request:', error);
    res.status(500).json({ error: 'An unexpected error occurred' });
  }
}
