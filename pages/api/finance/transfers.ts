import { NextApiRequest, NextApiResponse } from 'next';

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

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Check authentication (placeholder for real auth)
  const isAuthenticated = true;
  if (!isAuthenticated) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  try {
    if (req.method === 'GET') {
      // Extract query parameters for filtering and pagination
      const { 
        page = '1', 
        limit = '10', 
        type, 
        startDate, 
        endDate,
        sourceAccount,
        destinationAccount,
        minAmount,
        maxAmount,
        status,
        search,
        sortBy = 'date',
        sortOrder = 'desc',
        branchId = '',
        tenantId = 'default'
      } = req.query;
      
      // Convert pagination params to numbers
      const pageNumber = parseInt(page as string, 10);
      const limitNumber = parseInt(limit as string, 10);
      
      // Apply filters
      let filteredTransfers = [...mockTransfers];
      
      // Filter by tenant and branch if provided
      if (tenantId) {
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.tenantId === tenantId
        );
      }
      
      if (branchId) {
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.branchId === branchId
        );
      }
      
      // Filter by type if provided
      if (type) {
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.type === type
        );
      }
      
      // Filter by status if provided
      if (status) {
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.status === status
        );
      }
      
      // Filter by date range if provided
      if (startDate) {
        const startDateTime = new Date(startDate as string).getTime();
        filteredTransfers = filteredTransfers.filter(transfer => 
          new Date(transfer.createdAt).getTime() >= startDateTime
        );
      }
      
      if (endDate) {
        const endDateTime = new Date(endDate as string).getTime();
        filteredTransfers = filteredTransfers.filter(transfer => 
          new Date(transfer.createdAt).getTime() <= endDateTime
        );
      }
      
      // Filter by source account if provided
      if (sourceAccount) {
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.sourceAccountId === sourceAccount || 
          transfer.sourceAccount.toLowerCase().includes((sourceAccount as string).toLowerCase())
        );
      }
      
      // Filter by destination account if provided
      if (destinationAccount) {
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.destinationAccountId === destinationAccount || 
          transfer.destinationAccount.toLowerCase().includes((destinationAccount as string).toLowerCase())
        );
      }
      
      // Filter by amount range if provided
      if (minAmount) {
        const min = parseInt(minAmount as string, 10);
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.amount >= min
        );
      }
      
      if (maxAmount) {
        const max = parseInt(maxAmount as string, 10);
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.amount <= max
        );
      }
      
      // Search functionality (search in ID, description, accounts)
      if (search) {
        const searchTerm = (search as string).toLowerCase();
        filteredTransfers = filteredTransfers.filter(transfer => 
          transfer.id.toLowerCase().includes(searchTerm) ||
          transfer.description.toLowerCase().includes(searchTerm) ||
          transfer.sourceAccount.toLowerCase().includes(searchTerm) ||
          transfer.destinationAccount.toLowerCase().includes(searchTerm)
        );
      }
      
      // Sort transfers based on query parameters
      const sortField = sortBy as keyof Transfer;
      filteredTransfers.sort((a, b) => {
        if (sortField === 'amount') {
          return sortOrder === 'desc' 
            ? b.amount - a.amount 
            : a.amount - b.amount;
        } else if (sortField === 'date' || sortField === 'createdAt') {
          const dateA = new Date(a.createdAt);
          const dateB = new Date(b.createdAt);
          return sortOrder === 'desc' 
            ? dateB.getTime() - dateA.getTime() 
            : dateA.getTime() - dateB.getTime();
        }
        
        // Default string comparison for other fields
        const valueA = String(a[sortField] || '');
        const valueB = String(b[sortField] || '');
        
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
          accounts: mockAccounts,
          pagination: {
            total: filteredTransfers.length,
            page: pageNumber,
            limit: limitNumber,
            pages: Math.ceil(filteredTransfers.length / limitNumber)
          }
        }
      });
    } else if (req.method === 'POST') {
      // Create a new transfer
      const { 
        sourceAccountId,
        destinationAccountId,
        amount,
        description,
        branchId = 'BR-001',
        tenantId = 'default'
      } = req.body;
      
      // Validate required fields
      if (!sourceAccountId || !destinationAccountId || !amount) {
        return res.status(400).json({ 
          success: false,
          error: 'Missing required fields: sourceAccountId, destinationAccountId, and amount are required' 
        });
      }
      
      // Find source and destination accounts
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
        transferType = 'Deposit';
      } else if (sourceAccount.type === 'Cash' && destinationAccount.type === 'Bank') {
        transferType = 'Withdrawal';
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
        createdBy: 'Admin', // This would be from auth context in real implementation
        branchId,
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
