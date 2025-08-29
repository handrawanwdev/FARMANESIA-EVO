import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import DummyDataGenerator from '@/utils/dummy-data-generator';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import logger from '@/lib/logger';

// Simple auth options for session handling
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

// Interface for transaction data
export interface Transaction {
  id: string;
  date: string;
  time: string;
  customerId: string;
  customerName: string;
  cashierId: string;
  cashierName: string;
  shiftId?: string;
  branchId: string;
  items: TransactionItem[];
  totalItems: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'qris' | 'ewallet';
  paymentDetails?: any;
  status: 'completed' | 'pending' | 'cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt?: Date;
}

// Interface for transaction item
export interface TransactionItem {
  productId: string;
  productName: string;
  productCode?: string;
  categoryId?: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}

// Sample product data used for transaction items
const mockProducts = [
  {
    id: 'P001',
    name: 'Paracetamol 500mg',
    code: 'PAR500MG',
    categoryId: 'C001',
    unitPrice: 5000
  },
  {
    id: 'P002',
    name: 'Vitamin C 1000mg',
    code: 'VITC1000',
    categoryId: 'C002',
    unitPrice: 25000
  },
  {
    id: 'P003',
    name: 'Antibiotik Amoxicillin',
    code: 'AMOX500',
    categoryId: 'C003',
    unitPrice: 15000
  },
  {
    id: 'P004',
    name: 'Loratadine 10mg',
    code: 'LOR10MG',
    categoryId: 'C001',
    unitPrice: 12000
  },
  {
    id: 'P005',
    name: 'Salep Kulit Hydrocortisone',
    code: 'HYDC15G',
    categoryId: 'C004',
    unitPrice: 18000
  }
];

// Sample customers
const mockCustomers = [
  { id: 'CUS001', name: 'Budi Santoso' },
  { id: 'CUS002', name: 'Siti Rahayu' },
  { id: 'CUS003', name: 'Ahmad Fauzi' },
  { id: 'CUS004', name: 'Diana Putri' },
  { id: 'CUS005', name: 'Umum' }
];

// Sample cashiers
const mockCashiers = [
  { id: 'EMP001', name: 'Kasir 1' },
  { id: 'EMP002', name: 'Kasir 2' },
  { id: 'EMP003', name: 'Kasir 3' }
];

// Generate random transaction items
const generateTransactionItems = (count: number): TransactionItem[] => {
  const items: TransactionItem[] = [];
  const shuffledProducts = [...mockProducts].sort(() => 0.5 - Math.random());
  const selectedProducts = shuffledProducts.slice(0, count);
  
  selectedProducts.forEach(product => {
    const quantity = Math.floor(Math.random() * 5) + 1;
    const unitPrice = product.unitPrice;
    const discount = Math.random() > 0.7 ? Math.floor(unitPrice * 0.1) : 0;
    const subtotal = (unitPrice - discount) * quantity;
    
    items.push({
      productId: product.id,
      productName: product.name,
      productCode: product.code,
      categoryId: product.categoryId,
      quantity,
      unitPrice,
      discount,
      subtotal
    });
  });
  
  return items;
};

// Generate a set of mock transactions
const generateMockTransactions = (count: number, params: any = {}): Transaction[] => {
  const transactions: Transaction[] = [];
  
  for (let i = 0; i < count; i++) {
    // Generate date (within last 30 days)
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    // Random selectors
    const customer = mockCustomers[Math.floor(Math.random() * mockCustomers.length)];
    const cashier = mockCashiers[Math.floor(Math.random() * mockCashiers.length)];
    const paymentMethods = ['cash', 'card', 'qris', 'ewallet'] as const;
    const statusOptions = ['completed', 'pending', 'cancelled'] as const;
    const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
    // Weight towards completed (70% chance)
    const status = Math.random() < 0.7 
      ? 'completed' 
      : statusOptions[Math.floor(Math.random() * statusOptions.length)];
    
    // Generate items (1-5 items per transaction)
    const itemCount = Math.floor(Math.random() * 5) + 1;
    const items = generateTransactionItems(itemCount);
    
    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = Math.random() > 0.8 ? Math.floor(subtotal * 0.05) : 0; // 20% chance of transaction discount
    const tax = Math.floor((subtotal - discount) * 0.11); // 11% tax
    const total = subtotal - discount + tax;
    
    const transaction: Transaction = {
      id: `TRX-${10000 + i}`,
      date: format(date, 'dd MMM yyyy', { locale: id }),
      time: format(date, 'HH:mm', { locale: id }),
      customerId: customer.id,
      customerName: customer.name,
      cashierId: cashier.id,
      cashierName: cashier.name,
      shiftId: `SFT-${Math.floor(Math.random() * 3) + 1}`,
      branchId: 'BR001',
      items,
      totalItems: items.length,
      subtotal,
      discount,
      tax,
      total,
      paymentMethod,
      status,
      createdAt: date,
      updatedAt: date
    };
    
    transactions.push(transaction);
  }
  
  return transactions;
};

// Filter transactions based on query parameters
const filterTransactions = (transactions: Transaction[], params: any): Transaction[] => {
  let filtered = [...transactions];
  
  // Filter by date range
  if (params.startDate) {
    const startDate = new Date(params.startDate);
    filtered = filtered.filter(tx => {
      const txDate = new Date(tx.date.split(' ').join(' '));
      return txDate >= startDate;
    });
  }
  
  if (params.endDate) {
    const endDate = new Date(params.endDate);
    endDate.setHours(23, 59, 59, 999);
    filtered = filtered.filter(tx => {
      const txDate = new Date(tx.date.split(' ').join(' '));
      return txDate <= endDate;
    });
  }
  
  // Filter by status
  if (params.status && params.status !== 'all') {
    filtered = filtered.filter(tx => tx.status === params.status);
  }
  
  // Filter by payment method
  if (params.paymentMethod && params.paymentMethod !== 'all') {
    filtered = filtered.filter(tx => tx.paymentMethod === params.paymentMethod);
  }
  
  // Filter by customer
  if (params.customerId) {
    filtered = filtered.filter(tx => tx.customerId === params.customerId);
  }
  
  // Filter by cashier
  if (params.cashierId) {
    filtered = filtered.filter(tx => tx.cashierId === params.cashierId);
  }
  
  // Search by id, customer or cashier
  if (params.search) {
    const searchLower = params.search.toLowerCase();
    filtered = filtered.filter(tx => 
      tx.id.toLowerCase().includes(searchLower) || 
      tx.customerName.toLowerCase().includes(searchLower) ||
      tx.cashierName.toLowerCase().includes(searchLower)
    );
  }
  
  return filtered;
};

// Sort transactions
const sortTransactions = (transactions: Transaction[], sortBy = 'date', sortDirection = 'desc'): Transaction[] => {
  return [...transactions].sort((a, b) => {
    let valueA, valueB;
    
    // Handle special case for date
    if (sortBy === 'date') {
      const dateA = new Date(a.date.split(' ').join(' ')).getTime();
      const dateB = new Date(b.date.split(' ').join(' ')).getTime();
      
      return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
    }
    
    // Handle other fields
    valueA = (a as any)[sortBy];
    valueB = (b as any)[sortBy];
    
    if (typeof valueA === 'string' && typeof valueB === 'string') {
      return sortDirection === 'asc' 
        ? valueA.localeCompare(valueB) 
        : valueB.localeCompare(valueA);
    } else if (typeof valueA === 'number' && typeof valueB === 'number') {
      return sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
    }
    
    return 0;
  });
};

// Define allowed query params and their types
const querySchema = {
  search: 'string',
  startDate: 'string',
  endDate: 'string',
  status: 'string',
  paymentMethod: 'string',
  customerId: 'string',
  cashierId: 'string',
  branchId: 'string',
  page: 'number',
  limit: 'number',
  sortBy: 'string',
  sortDirection: 'string'
};

// Main handler function
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  try {
    // Get session for authentication
    let session = null;
    try {
      session = await getServerSession(req, res, authOptions);
    } catch (authError) {
      logger.warn('Auth error, continuing with limited access', { error: authError });
    }
    
    // In production, require authentication for write operations
    if (process.env.NODE_ENV === 'production' && !session && req.method !== 'GET') {
      return error(res, 'Unauthorized', 401);
    }
    
    const user = session?.user;
    
    switch (req.method) {
      case 'GET':
        return getTransactions(req, res, context, user);
      case 'POST':
        return createTransaction(req, res, context, user);
      case 'PUT':
        return updateTransaction(req, res, context, user);
      case 'DELETE':
        return deleteTransaction(req, res, context, user);
      default:
        return error(res, 'Method not allowed', 405);
    }
  } catch (err: any) {
    logger.error('Error in POS transactions handler:', err);
    return error(res, err.message || 'Internal server error', err.statusCode || 500);
  }
}

// GET - get all transactions with filtering and pagination
const getTransactions = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) => {
  try {
    logger.info('Getting POS transactions', { method: 'GET', endpoint: '/api/pos/transactions' });
    
    // Parse query parameters safely
    const params: any = {};
    params.page = parseInt(req.query.page as string) || 1;
    params.limit = parseInt(req.query.limit as string) || 10;
    params.sortBy = req.query.sortBy as string || 'date';
    params.sortDirection = req.query.sortDirection as string || 'desc';
    params.status = req.query.status as string || 'all';
    params.paymentMethod = req.query.paymentMethod as string || 'all';
    params.search = req.query.search as string || '';
    params.startDate = req.query.startDate as string || '';
    params.endDate = req.query.endDate as string || '';
    
    // Generate 50 mock transactions
    const allTransactions = generateMockTransactions(50);
    
    // Apply filters
    let filteredTransactions = filterTransactions(allTransactions, params);
    
    // Apply sorting
    filteredTransactions = sortTransactions(filteredTransactions, params.sortBy, params.sortDirection);
    
    // Apply pagination
    const totalItems = filteredTransactions.length;
    const totalPages = Math.ceil(totalItems / params.limit);
    const startIndex = (params.page - 1) * params.limit;
    const endIndex = params.page * params.limit;
    const paginatedTransactions = filteredTransactions.slice(startIndex, endIndex);
    
    logger.info(`Retrieved ${paginatedTransactions.length} transactions from ${totalItems} total`);
    
    return success(res, {
      data: paginatedTransactions,
      total: totalItems,
      page: params.page,
      limit: params.limit,
      totalPages
    });
  } catch (err) {
    console.error('Error fetching transactions:', err);
    return error(res, 'Failed to fetch transactions', 500);
  }
};

// GET - get transaction by ID
const getTransactionById = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) => {
  try {
    const { id } = req.query;
    
    // Generate a specific transaction for the given ID
    const allTransactions = generateMockTransactions(50);
    const transaction = allTransactions.find(t => t.id === id);
    
    if (!transaction) {
      return error(res, 'Transaction not found', 404);
    }
    
    return success(res, transaction);
  } catch (err) {
    console.error('Error fetching transaction by ID:', err);
    return error(res, 'Failed to fetch transaction', 500);
  }
};

// POST - create a new transaction
const createTransaction = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) => {
  try {
    const transactionData = req.body;
    
    // Generate a new transaction ID
    const newId = `TRX-${Math.floor(10000 + Math.random() * 90000)}`;
    
    // Create a new transaction (in a real system, this would save to a database)
    const newTransaction = {
      ...transactionData,
      id: newId,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    return success(res, newTransaction, 201);
  } catch (err) {
    console.error('Error creating transaction:', err);
    return error(res, 'Failed to create transaction', 500);
  }
};

// PUT - update an existing transaction
const updateTransaction = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) => {
  try {
    const { id } = req.query;
    const transactionData = req.body;
    
    // Generate a mock transaction for the ID
    const allTransactions = generateMockTransactions(50);
    const transaction = allTransactions.find(t => t.id === id);
    
    if (!transaction) {
      return error(res, 'Transaction not found', 404);
    }
    
    // Update the transaction (in a real system, this would update the database)
    const updatedTransaction = {
      ...transaction,
      ...transactionData,
      updatedAt: new Date()
    };
    
    return success(res, updatedTransaction);
  } catch (err) {
    console.error('Error updating transaction:', err);
    return error(res, 'Failed to update transaction', 500);
  }
};

// DELETE - delete a transaction
const deleteTransaction = async (req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) => {
  try {
    const { id } = req.query;
    
    // Generate a mock transaction for the ID
    const allTransactions = generateMockTransactions(50);
    const transaction = allTransactions.find(t => t.id === id);
    
    if (!transaction) {
      return error(res, 'Transaction not found', 404);
    }
    
    // In a real system, this would delete from the database
    
    return success(res, { message: 'Transaction deleted successfully' });
  } catch (err) {
    console.error('Error deleting transaction:', err);
    return error(res, 'Failed to delete transaction', 500);
  }
};

// Export the handler with API utilities
export default withApiHandler(handler);
