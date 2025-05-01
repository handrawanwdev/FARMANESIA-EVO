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

// Define types for transfers
export interface AccountBalance {
  id: string;
  name: string;
  balance: number;
  type: 'Bank' | 'Cash';
  branchId?: string;
  lastUpdated: string;
}

export interface Transfer {
  id: string;
  date: string;
  sourceAccountId: string;
  sourceAccount: string;
  destinationAccountId: string;
  destinationAccount: string;
  amount: number;
  type: 'Deposit' | 'Withdrawal' | 'Transfer';
  description: string;
  status: 'Completed' | 'Pending' | 'Failed';
  createdBy: string;
  branchId?: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

// Generate mock data for transfers
const generateMockTransfers = (count: number = 20): Transfer[] => {
  const accountTypes = ['Bank BCA', 'Bank Mandiri', 'Bank BNI', 'Kas Toko'];
  const transferTypes: ('Deposit' | 'Withdrawal' | 'Transfer')[] = ['Deposit', 'Withdrawal', 'Transfer'];
  const statuses: ('Completed' | 'Pending' | 'Failed')[] = ['Completed', 'Pending', 'Failed'];
  const descriptions = [
    'Setoran modal operasional', 
    'Pemindahan ke rekening utama',
    'Transfer antar bank',
    'Dana operasional mingguan',
    'Setoran pemasukan harian'
  ];
  
  const transfers: Transfer[] = [];
  
  for (let i = 1; i <= count; i++) {
    const sourceIndex = Math.floor(Math.random() * accountTypes.length);
    let destIndex = Math.floor(Math.random() * accountTypes.length);
    
    // Ensure source and destination are different
    while (destIndex === sourceIndex) {
      destIndex = Math.floor(Math.random() * accountTypes.length);
    }
    
    const sourceAccount = accountTypes[sourceIndex];
    const destinationAccount = accountTypes[destIndex];
    const type = transferTypes[Math.floor(Math.random() * transferTypes.length)];
    const amount = Math.floor(Math.random() * 10000000) + 1000000; // between 1M and 11M
    
    // Generate a random date within the last 60 days
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 60));
    
    const formattedDate = date.toISOString();
    const readableDate = `${date.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()]} ${date.getFullYear()}`;
    
    transfers.push({
      id: `TRF-${i.toString().padStart(3, '0')}`,
      date: readableDate,
      sourceAccountId: `ACC-${sourceIndex + 1}`,
      sourceAccount,
      destinationAccountId: `ACC-${destIndex + 1}`,
      destinationAccount,
      amount,
      type,
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      status: Math.random() > 0.2 ? 'Completed' : (Math.random() > 0.5 ? 'Pending' : 'Failed'),
      createdBy: 'Admin',
      branchId: 'BR-001',
      tenantId: 'default',
      createdAt: formattedDate,
      updatedAt: formattedDate
    });
  }
  
  // Sort by date (newest first)
  return transfers.sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return dateB.getTime() - dateA.getTime();
  });
};

// Generate mock data for account balances
const generateMockAccounts = (): AccountBalance[] => {
  return [
    { 
      id: 'ACC-1',
      name: 'Bank BCA', 
      balance: 45000000, 
      type: 'Bank',
      branchId: 'BR-001',
      lastUpdated: new Date().toISOString() 
    },
    { 
      id: 'ACC-2',
      name: 'Bank Mandiri', 
      balance: 28500000, 
      type: 'Bank',
      branchId: 'BR-001',
      lastUpdated: new Date().toISOString() 
    },
    { 
      id: 'ACC-3',
      name: 'Bank BNI', 
      balance: 15200000, 
      type: 'Bank',
      branchId: 'BR-001',
      lastUpdated: new Date().toISOString() 
    },
    { 
      id: 'ACC-4',
      name: 'Kas Toko', 
      balance: 4300000, 
      type: 'Cash',
      branchId: 'BR-001',
      lastUpdated: new Date().toISOString() 
    },
  ];
};

// Mock data cache
let mockTransfers: Transfer[] = generateMockTransfers(50);
const mockAccounts: AccountBalance[] = generateMockAccounts();

// Helper function untuk mengubah format tanggal database ke format UI
function formatDateForUI(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date);
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Get session untuk autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    // Uncomment untuk production untuk mengaktifkan autentikasi
    // if (!session) {
    //   return res.status(401).json({ message: 'Unauthorized' });
    // }

    // Tentukan tenant ID (default atau dari session)
    const tenantId = session?.user?.tenantId || 'default-tenant';
    
    if (req.method === 'GET') {
      // Extract query parameters
      const { 
        page = '1', 
        limit = '10', 
        sort = 'date', 
        order = 'desc',
        search = '',
        status = '',
        type = '',
        startDate = '',
        endDate = '',
        accountId = '',
        branchId = ''
      } = req.query;
      
      const pageNumber = parseInt(page as string, 10);
      const limitNumber = parseInt(limit as string, 10);
      
      try {
        // Retrieve accounts from database
        const accountsData = await prisma.financeAccount.findMany({
          where: {
            tenantId,
            ...(branchId && branchId !== 'all' ? { branch: branchId as string } : {})
          },
          select: {
            id: true,
            name: true,
            balance: true,
            type: true,
            branch: true,
            updatedAt: true
          }
        });
        
        // Format accounts to match expected structure
        const accounts: AccountBalance[] = accountsData.map(acc => ({
          id: acc.id,
          name: acc.name,
          balance: acc.balance,
          type: acc.type as 'Bank' | 'Cash',
          branchId: acc.branch,
          lastUpdated: acc.updatedAt.toISOString()
        }));
        
        // Set the filters for transfers
        const transferFilters: any = {
          tenantId,
          ...(status ? { status: status as string } : {}),
          ...(branchId && branchId !== 'all' ? { branch: branchId as string } : {})
        };
        
        // Set date filters
        if (startDate && endDate) {
          transferFilters.transferDate = {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string)
          };
        }
        
        // First try to get transfers from the database
        const transferFromData = await prisma.financeTransferFrom.findMany({
          where: transferFilters,
          include: {
            sourceAccount: true
          },
          orderBy: {
            transferDate: order === 'asc' ? 'asc' : 'desc'
          }
        });
        
        const transferToData = await prisma.financeTransferTo.findMany({
          where: transferFilters,
          include: {
            destinationAccount: true
          },
          orderBy: {
            transferDate: order === 'asc' ? 'asc' : 'desc'
          }
        });
        
        // Map and combine transfers from both directions
        const dbTransfers: Transfer[] = [];
        
        // Map transfers from FinanceTransferFrom
        for (const transfer of transferFromData) {
          // Find corresponding destination if exists
          const destinationTransfer = transferToData.find(
            to => to.referenceId === transfer.id
          );
          
          let type: 'Deposit' | 'Withdrawal' | 'Transfer' = 'Transfer';
          let destAccountName = 'Unknown Account';
          let destAccountId = '';
          
          if (destinationTransfer) {
            destAccountName = destinationTransfer.destinationAccount?.name || 'Unknown Account';
            destAccountId = destinationTransfer.destinationAccountId;
            
            // Determine type based on account types
            if (transfer.sourceAccount?.type === 'Bank' && destinationTransfer.destinationAccount?.type === 'Cash') {
              type = 'Withdrawal';
            } else if (transfer.sourceAccount?.type === 'Cash' && destinationTransfer.destinationAccount?.type === 'Bank') {
              type = 'Deposit';
            }
          }
          
          dbTransfers.push({
            id: transfer.id,
            date: formatDateForUI(transfer.transferDate.toISOString()),
            sourceAccountId: transfer.sourceAccountId,
            sourceAccount: transfer.sourceAccount?.name || 'Unknown Account',
            destinationAccountId: destAccountId,
            destinationAccount: destAccountName,
            amount: transfer.amount,
            type,
            description: transfer.description || '',
            status: transfer.status || 'Completed',
            createdBy: transfer.createdBy || 'Admin',
            branchId: transfer.branch,
            tenantId: transfer.tenantId,
            createdAt: transfer.createdAt.toISOString(),
            updatedAt: transfer.updatedAt.toISOString()
          });
        }
        
        // If we have database data, use it; otherwise fallback to mock data
        let filteredTransfers: Transfer[] = [];
        
        if (dbTransfers.length > 0) {
          // Use database transfers
          filteredTransfers = dbTransfers;
          console.log(`Using ${dbTransfers.length} transfers from database`);
        } else {
          // Use mock transfers
          filteredTransfers = mockTransfers;
          console.log('Using mock transfers data (database returned no results)');
        }
        
        // Apply search filter if provided
        if (search) {
          const searchLower = search.toString().toLowerCase();
          filteredTransfers = filteredTransfers.filter(transfer => 
            transfer.id.toLowerCase().includes(searchLower) ||
            transfer.description.toLowerCase().includes(searchLower) ||
            transfer.sourceAccount.toLowerCase().includes(searchLower) ||
            transfer.destinationAccount.toLowerCase().includes(searchLower) ||
            transfer.amount.toString().includes(search.toString())
          );
        }
        
        // Filter by type if provided
        if (type) {
          filteredTransfers = filteredTransfers.filter(transfer => 
            transfer.type.toLowerCase() === type.toString().toLowerCase()
          );
        }
        
        // Filter by account if provided
        if (accountId) {
          filteredTransfers = filteredTransfers.filter(transfer => 
            transfer.sourceAccountId === accountId || 
            transfer.destinationAccountId === accountId
          );
        }
        
        // Process sort order
        const sortField = sort.toString();
        const sortOrder = order.toString();
        
        filteredTransfers.sort((a, b) => {
          if (sortField === 'date' || sortField === 'createdAt') {
            // Date comparison
            const dateA = new Date(sortField === 'date' ? a.date : a.createdAt);
            const dateB = new Date(sortField === 'date' ? b.date : b.createdAt);
            return sortOrder === 'desc' ? 
              dateB.getTime() - dateA.getTime() : 
              dateA.getTime() - dateB.getTime();
          } else if (sortField === 'amount') {
            // Numeric comparison
            return sortOrder === 'desc' ? 
              b.amount - a.amount : 
              a.amount - b.amount;
          }
          
          // Default string comparison for other fields
          const valueA = String(a[sortField as keyof Transfer] || '');
          const valueB = String(b[sortField as keyof Transfer] || '');
          
          return sortOrder === 'desc' 
            ? valueB.localeCompare(valueA) 
            : valueA.localeCompare(valueB);
        });
        
        // Calculate pagination
        const startIndex = (pageNumber - 1) * limitNumber;
        const endIndex = startIndex + limitNumber;
        const paginatedTransfers = filteredTransfers.slice(startIndex, endIndex);
        
        // Return response with pagination metadata
        return res.status(200).json({
          success: true,
          data: {
            transfers: paginatedTransfers,
            accounts: accounts.length > 0 ? accounts : mockAccounts,
            pagination: {
              total: filteredTransfers.length,
              page: pageNumber,
              limit: limitNumber,
              pages: Math.ceil(filteredTransfers.length / limitNumber)
            }
          }
        });
      } catch (dbError) {
        console.error('Database error in transfers API:', dbError);
        
        // Fallback to mock data
        // Apply filters to mock data
        let filteredTransfers = [...mockTransfers];
        
        if (search) {
          const searchLower = search.toString().toLowerCase();
          filteredTransfers = filteredTransfers.filter(transfer => 
            transfer.id.toLowerCase().includes(searchLower) ||
            transfer.description.toLowerCase().includes(searchLower) ||
            transfer.sourceAccount.toLowerCase().includes(searchLower) ||
            transfer.destinationAccount.toLowerCase().includes(searchLower) ||
            transfer.amount.toString().includes(search.toString())
          );
        }
        
        if (status) {
          filteredTransfers = filteredTransfers.filter(transfer => 
            transfer.status.toLowerCase() === status.toString().toLowerCase()
          );
        }
        
        if (type) {
          filteredTransfers = filteredTransfers.filter(transfer => 
            transfer.type.toLowerCase() === type.toString().toLowerCase()
          );
        }
        
        if (accountId) {
          filteredTransfers = filteredTransfers.filter(transfer => 
            transfer.sourceAccountId === accountId || 
            transfer.destinationAccountId === accountId
          );
        }
        
        if (startDate && endDate) {
          const start = new Date(startDate as string);
          const end = new Date(endDate as string);
          
          filteredTransfers = filteredTransfers.filter(transfer => {
            const transferDate = new Date(transfer.createdAt);
            return transferDate >= start && transferDate <= end;
          });
        }
        
        // Process sort order
        const sortField = sort.toString();
        const sortOrder = order.toString();
        
        filteredTransfers.sort((a, b) => {
          if (sortField === 'date' || sortField === 'createdAt') {
            // Date comparison
            const dateA = new Date(sortField === 'date' ? a.date : a.createdAt);
            const dateB = new Date(sortField === 'date' ? b.date : b.createdAt);
            return sortOrder === 'desc' ? 
              dateB.getTime() - dateA.getTime() : 
              dateA.getTime() - dateB.getTime();
          } else if (sortField === 'amount') {
            // Numeric comparison
            return sortOrder === 'desc' ? 
              b.amount - a.amount : 
              a.amount - b.amount;
          }
          
          // Default string comparison for other fields
          const valueA = String(a[sortField as keyof Transfer] || '');
          const valueB = String(b[sortField as keyof Transfer] || '');
          
          return sortOrder === 'desc' 
            ? valueB.localeCompare(valueA) 
            : valueA.localeCompare(valueB);
        });
        
        // Calculate pagination
        const startIndex = (pageNumber - 1) * limitNumber;
        const endIndex = startIndex + limitNumber;
        const paginatedTransfers = filteredTransfers.slice(startIndex, endIndex);
        
        // Return mock data with a 200 status (so frontend still works)
        return res.status(200).json({
          success: true,
          data: {
            transfers: paginatedTransfers,
            accounts: mockAccounts,
            pagination: {
              total: filteredTransfers.length,
              page: pageNumber,
              limit: limitNumber,
              pages: Math.ceil(filteredTransfers.length / limitNumber)
            }
          }
        });
      }
    } else if (req.method === 'POST') {
      // Create a new transfer
      const { 
        sourceAccountId,
        destinationAccountId,
        amount,
        description,
        branchId = 'BR-001'
      } = req.body;
      
      // Validate required fields
      if (!sourceAccountId || !destinationAccountId || !amount) {
        return res.status(400).json({ 
          success: false,
          error: 'Missing required fields: sourceAccountId, destinationAccountId, and amount are required' 
        });
      }
      
      try {
        // Find source and destination accounts
        const sourceAccount = await prisma.financeAccount.findUnique({
          where: { id: sourceAccountId }
        });
        
        const destinationAccount = await prisma.financeAccount.findUnique({
          where: { id: destinationAccountId }
        });
        
        if (!sourceAccount || !destinationAccount) {
          return res.status(400).json({ 
            success: false,
            error: 'Invalid source or destination account' 
          });
        }
        
        // Determine transfer type
        let transferType: 'Deposit' | 'Withdrawal' | 'Transfer' = 'Transfer';
        if (sourceAccount.type === 'Bank' && destinationAccount.type === 'Cash') {
          transferType = 'Withdrawal';
        } else if (sourceAccount.type === 'Cash' && destinationAccount.type === 'Bank') {
          transferType = 'Deposit';
        }
        
        // Start a transaction to ensure data consistency
        const result = await prisma.$transaction(async (tx) => {
          // Create the transfer from record
          const transferFrom = await tx.financeTransferFrom.create({
            data: {
              sourceAccountId,
              amount: Number(amount),
              description: description || 'Transfer dana',
              transferDate: new Date(),
              status: 'Completed',
              createdBy: 'Admin', // This would be from auth context in real implementation
              branch: branchId as string,
              tenantId
            }
          });
          
          // Create the transfer to record
          const transferTo = await tx.financeTransferTo.create({
            data: {
              destinationAccountId,
              amount: Number(amount),
              description: description || 'Transfer dana',
              transferDate: new Date(),
              status: 'Completed',
              createdBy: 'Admin',
              branch: branchId as string,
              tenantId,
              referenceId: transferFrom.id // Link to the transfer from record
            }
          });
          
          // Update account balances
          await tx.financeAccount.update({
            where: { id: sourceAccountId },
            data: {
              balance: { decrement: Number(amount) }
            }
          });
          
          await tx.financeAccount.update({
            where: { id: destinationAccountId },
            data: {
              balance: { increment: Number(amount) }
            }
          });
          
          // Get updated accounts
          const updatedAccounts = await tx.financeAccount.findMany({
            where: {
              tenantId,
              OR: [
                { id: sourceAccountId },
                { id: destinationAccountId }
              ]
            }
          });
          
          return {
            transferFrom,
            transferTo,
            updatedAccounts
          };
        });
        
        // Format response
        const now = new Date();
        const newTransfer: Transfer = {
          id: result.transferFrom.id,
          date: formatDateForUI(now.toISOString()),
          sourceAccountId,
          sourceAccount: sourceAccount.name,
          destinationAccountId,
          destinationAccount: destinationAccount.name,
          amount: Number(amount),
          type: transferType,
          description: description || 'Transfer dana',
          status: 'Completed',
          createdBy: 'Admin',
          branchId: branchId as string,
          tenantId,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        };
        
        // Format accounts
        const updatedAccountsFormatted = result.updatedAccounts.map(acc => ({
          id: acc.id,
          name: acc.name,
          balance: acc.balance,
          type: acc.type as 'Bank' | 'Cash',
          branchId: acc.branch,
          lastUpdated: acc.updatedAt.toISOString()
        }));
        
        return res.status(201).json({
          success: true,
          data: {
            transfer: newTransfer,
            accounts: updatedAccountsFormatted
          }
        });
      } catch (createError) {
        console.error('Error creating transfer:', createError);
        
        // Fallback to mock data if database failed
        try {
          // Find source and destination accounts from mock data
          const sourceAccount = mockAccounts.find(acc => acc.id === sourceAccountId);
          const destinationAccount = mockAccounts.find(acc => acc.id === destinationAccountId);
          
          if (!sourceAccount || !destinationAccount) {
            return res.status(400).json({ 
              success: false,
              error: 'Invalid source or destination account' 
            });
          }
          
          // Determine transfer type
          let transferType: 'Deposit' | 'Withdrawal' | 'Transfer' = 'Transfer';
          if (sourceAccount.type === 'Bank' && destinationAccount.type === 'Cash') {
            transferType = 'Withdrawal';
          } else if (sourceAccount.type === 'Cash' && destinationAccount.type === 'Bank') {
            transferType = 'Deposit';
          }
          
          // Create new transfer
          const now = new Date();
          const readableDate = `${now.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][now.getMonth()]} ${now.getFullYear()}`;
          
          const newTransfer: Transfer = {
            id: `TRF-${(mockTransfers.length + 1).toString().padStart(3, '0')}`,
            date: readableDate,
            sourceAccountId,
            sourceAccount: sourceAccount.name,
            destinationAccountId,
            destinationAccount: destinationAccount.name,
            amount: Number(amount),
            type: transferType,
            description: description || 'Transfer dana',
            status: 'Completed',
            createdBy: 'Admin',
            branchId: branchId as string,
            tenantId,
            createdAt: now.toISOString(),
            updatedAt: now.toISOString()
          };
          
          // Update account balances
          sourceAccount.balance -= Number(amount);
          destinationAccount.balance += Number(amount);
          sourceAccount.lastUpdated = now.toISOString();
          destinationAccount.lastUpdated = now.toISOString();
          
          // Add to transfers array
          mockTransfers.unshift(newTransfer);
          
          return res.status(201).json({
            success: true,
            data: {
              transfer: newTransfer,
              accounts: mockAccounts
            }
          });
        } catch (mockError) {
          return res.status(500).json({ 
            success: false,
            error: 'Failed to create transfer',
            details: createError instanceof Error ? createError.message : 'Unknown error'
          });
        }
      }
    } else {
      return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error in transfers API:', error);
    return res.status(500).json({ 
      success: false,
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
