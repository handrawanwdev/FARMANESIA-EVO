/**
 * Finance Service Tests
 * 
 * Test suite for the FinanceService implementation
 */

import { FinanceService, Transaction, LedgerEntry } from '../../services/finance-service';
import { ApiService } from '../../services/api-service';
import { enhancedCache } from '../../services/enhanced-cache-service';

// Mock dependencies
jest.mock('../../services/api-service');
jest.mock('../../services/enhanced-cache-service');
jest.mock('../../services/circuit-breaker');

describe('FinanceService', () => {
  let financeService: FinanceService;
  let mockApiService: jest.Mocked<ApiService>;
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mock instances
    mockApiService = ApiService.getInstance() as jest.Mocked<ApiService>;
    
    // Create finance service instance
    financeService = FinanceService.getInstance();
    
    // Performance mock
    jest.spyOn(global, 'performance').mockImplementation(() => ({
      now: jest.fn().mockReturnValue(100),
      mark: jest.fn(),
      measure: jest.fn(),
      getEntries: jest.fn(),
      getEntriesByName: jest.fn(),
      getEntriesByType: jest.fn(),
      clearMarks: jest.fn(),
      clearMeasures: jest.fn(),
      toJSON: jest.fn()
    } as unknown as Performance));
  });
  
  describe('getSummary method', () => {
    it('should fetch finance summary with default parameters', async () => {
      // Create a date object for testing
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(now.getDate() - 30);
      const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];
      
      // Mock response for finance summary
      const mockSummaryResponse = {
        totalIncome: 15000,
        totalExpense: 8500,
        netProfit: 6500,
        incomeByCategory: [
          { category: 'Sales', amount: 12000 },
          { category: 'Services', amount: 3000 }
        ],
        expenseByCategory: [
          { category: 'Purchases', amount: 5000 },
          { category: 'Utilities', amount: 2000 },
          { category: 'Salaries', amount: 1500 }
        ],
        recentTransactions: [
          { 
            id: '1', 
            type: 'income',
            amount: 500,
            description: 'Product sale',
            date: todayStr,
            status: 'completed',
            createdAt: now.toISOString(),
            updatedAt: now.toISOString()
          },
          {
            id: '2',
            type: 'expense',
            amount: 200,
            description: 'Office supplies',
            date: todayStr,
            status: 'completed',
            createdAt: now.toISOString(),
            updatedAt: now.toISOString()
          }
        ],
        accountBalances: [
          { account: 'Main Account', balance: 25000 },
          { account: 'Petty Cash', balance: 1500 }
        ],
        periodComparison: {
          currentPeriod: {
            income: 15000,
            expense: 8500,
            profit: 6500
          },
          previousPeriod: {
            income: 14000,
            expense: 8000,
            profit: 6000
          },
          percentageChange: {
            income: 7.14,
            expense: 6.25,
            profit: 8.33
          }
        },
        incomeVsExpenseMonthly: {
          months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          income: [12000, 13000, 14000, 13500, 14500, 15000],
          expense: [7000, 7500, 7800, 8000, 8200, 8500]
        }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockSummaryResponse);
      
      const result = await financeService.getSummary();
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/summary-real', {
        startDate: expect.any(String),
        endDate: expect.any(String),
        includeMonthlyComparison: true
      });
      
      // Verify that we're passing start and end dates
      const callArgs = mockApiService.get.mock.calls[0][1];
      expect(callArgs.endDate).toBeDefined();
      expect(callArgs.startDate).toBeDefined();
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockSummaryResponse);
      expect(result.data.totalIncome).toBe(15000);
      expect(result.data.totalExpense).toBe(8500);
      expect(result.data.netProfit).toBe(6500);
    });
    
    it('should fetch finance summary with custom date range', async () => {
      const mockSummaryResponse = {
        totalIncome: 5000,
        totalExpense: 3000,
        netProfit: 2000,
        incomeByCategory: [{ category: 'Sales', amount: 5000 }],
        expenseByCategory: [{ category: 'Purchases', amount: 3000 }],
        recentTransactions: [],
        accountBalances: [{ account: 'Main Account', balance: 25000 }],
        periodComparison: {
          currentPeriod: { income: 5000, expense: 3000, profit: 2000 },
          previousPeriod: { income: 4800, expense: 2900, profit: 1900 },
          percentageChange: { income: 4.17, expense: 3.45, profit: 5.26 }
        }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockSummaryResponse);
      
      const result = await financeService.getSummary({
        startDate: '2023-01-01',
        endDate: '2023-01-31',
        includeMonthlyComparison: false
      });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/summary-real', {
        startDate: '2023-01-01',
        endDate: '2023-01-31',
        includeMonthlyComparison: false
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockSummaryResponse);
    });
    
    it('should handle API errors properly', async () => {
      // Mock API error
      const mockError = {
        response: {
          status: 500,
          data: {
            message: 'Database connection failed',
            code: 'DB_ERROR'
          }
        }
      };
      
      mockApiService.get.mockRejectedValueOnce(mockError);
      
      const result = await financeService.getSummary();
      
      expect(mockApiService.get).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('DB_ERROR');
      expect(result.error?.message).toBe('Database connection failed');
    });
  });
  
  describe('getTransactions method', () => {
    it('should fetch transactions with default parameters', async () => {
      const mockTransactionsResponse = {
        transactions: [
          {
            id: '1',
            type: 'income',
            amount: 1000,
            description: 'Product sale',
            category: 'Sales',
            date: '2023-01-15',
            status: 'completed',
            createdBy: 'user1',
            createdAt: '2023-01-15T10:00:00Z',
            updatedAt: '2023-01-15T10:00:00Z'
          },
          {
            id: '2',
            type: 'expense',
            amount: 500,
            description: 'Office supplies',
            category: 'Office Expenses',
            date: '2023-01-16',
            status: 'completed',
            createdBy: 'user1',
            createdAt: '2023-01-16T14:00:00Z',
            updatedAt: '2023-01-16T14:00:00Z'
          }
        ],
        pagination: {
          page: 1,
          pageSize: 25,
          total: 2,
          totalPages: 1
        }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockTransactionsResponse);
      
      const result = await financeService.getTransactions();
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/transactions', {
        page: 1,
        limit: 25,
        startDate: expect.any(String),
        endDate: expect.any(String)
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockTransactionsResponse);
      expect(result.data.transactions).toHaveLength(2);
    });
    
    it('should apply filters correctly', async () => {
      const mockTransactionsResponse = {
        transactions: [
          {
            id: '1',
            type: 'income',
            amount: 1000,
            description: 'Product sale',
            category: 'Sales',
            date: '2023-01-15',
            status: 'completed',
            createdBy: 'user1',
            createdAt: '2023-01-15T10:00:00Z',
            updatedAt: '2023-01-15T10:00:00Z'
          }
        ],
        pagination: {
          page: 1,
          pageSize: 20,
          total: 1,
          totalPages: 1
        }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockTransactionsResponse);
      
      const result = await financeService.getTransactions({
        page: 1,
        pageSize: 20,
        type: 'income',
        category: 'Sales',
        status: 'completed',
        search: 'product',
        startDate: '2023-01-01',
        endDate: '2023-01-31'
      });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/transactions', {
        page: 1,
        limit: 20,
        type: 'income',
        category: 'Sales',
        status: 'completed',
        search: 'product',
        startDate: '2023-01-01',
        endDate: '2023-01-31'
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockTransactionsResponse);
    });
  });
  
  describe('getTransactionById method', () => {
    it('should fetch a single transaction by ID', async () => {
      const mockTransaction = {
        id: '123',
        type: 'income',
        amount: 2500,
        description: 'Service payment',
        category: 'Services',
        date: '2023-01-20',
        referenceNumber: 'INV-2023-001',
        status: 'completed',
        createdBy: 'user1',
        createdAt: '2023-01-20T09:30:00Z',
        updatedAt: '2023-01-20T09:30:00Z'
      };
      
      mockApiService.get.mockResolvedValueOnce(mockTransaction);
      
      const result = await financeService.getTransactionById('123');
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/transactions/123', {});
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockTransaction);
    });
    
    it('should handle transaction not found', async () => {
      const mockError = {
        response: {
          status: 404,
          data: {
            message: 'Transaction not found',
            code: 'NOT_FOUND'
          }
        }
      };
      
      mockApiService.get.mockRejectedValueOnce(mockError);
      
      const result = await financeService.getTransactionById('999');
      
      expect(mockApiService.get).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('NOT_FOUND');
    });
  });
  
  describe('createTransaction method', () => {
    it('should create a new transaction successfully', async () => {
      const newTransaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'> = {
        type: 'income',
        amount: 750,
        description: 'Consultation fee',
        category: 'Services',
        date: '2023-01-25',
        status: 'completed'
      };
      
      const mockResponse = {
        ...newTransaction,
        id: '456',
        createdBy: 'user1',
        createdAt: '2023-01-25T15:45:00Z',
        updatedAt: '2023-01-25T15:45:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockResponse);
      
      const result = await financeService.createTransaction(newTransaction);
      
      expect(mockApiService.post).toHaveBeenCalledWith(
        '/api/finance/transactions',
        newTransaction,
        undefined
      );
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(enhancedCache.clearNamespace).toHaveBeenCalled();
    });
    
    it('should handle validation errors', async () => {
      const invalidTransaction = {
        // Missing required fields
        amount: -100, // Invalid amount
        type: 'unknown' // Invalid type
      };
      
      const mockError = {
        response: {
          status: 400,
          data: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            details: {
              amount: 'Amount must be positive',
              type: 'Type must be one of: income, expense, transfer',
              description: 'Description is required'
            }
          }
        }
      };
      
      mockApiService.post.mockRejectedValueOnce(mockError);
      
      const result = await financeService.createTransaction(invalidTransaction as any);
      
      expect(mockApiService.post).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('VALIDATION_ERROR');
      expect(result.error?.details).toBeDefined();
    });
  });
  
  describe('updateTransaction method', () => {
    it('should update a transaction successfully', async () => {
      const transactionId = '123';
      const updateData: Partial<Transaction> = {
        amount: 800,
        description: 'Updated description',
        status: 'completed'
      };
      
      const mockResponse = {
        id: transactionId,
        type: 'income',
        amount: 800,
        description: 'Updated description',
        category: 'Services',
        date: '2023-01-20',
        status: 'completed',
        createdBy: 'user1',
        createdAt: '2023-01-20T09:30:00Z',
        updatedAt: '2023-01-25T11:20:00Z'
      };
      
      mockApiService.put.mockResolvedValueOnce(mockResponse);
      
      const result = await financeService.updateTransaction(transactionId, updateData);
      
      expect(mockApiService.put).toHaveBeenCalledWith(
        '/api/finance/transactions/123',
        updateData,
        undefined
      );
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(enhancedCache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('deleteTransaction method', () => {
    it('should delete a transaction successfully', async () => {
      const transactionId = '123';
      const mockResponse = { success: true };
      
      mockApiService.delete.mockResolvedValueOnce(mockResponse);
      
      const result = await financeService.deleteTransaction(transactionId);
      
      expect(mockApiService.delete).toHaveBeenCalledWith('/api/finance/transactions/123', undefined);
      expect(result.success).toBeTruthy();
      expect(enhancedCache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('getLedgerEntries method', () => {
    it('should fetch ledger entries with filtering', async () => {
      const mockResponse = {
        entries: [
          {
            id: '1',
            transactionId: 'tx-1',
            accountId: 'acc-1',
            amount: 1000,
            type: 'debit',
            date: '2023-01-15',
            description: 'Cash sale',
            category: 'Sales',
            referenceNumber: 'REF001',
            createdAt: '2023-01-15T10:00:00Z'
          },
          {
            id: '2',
            transactionId: 'tx-1',
            accountId: 'acc-2',
            amount: 1000,
            type: 'credit',
            date: '2023-01-15',
            description: 'Cash sale',
            category: 'Sales',
            referenceNumber: 'REF001',
            createdAt: '2023-01-15T10:00:00Z'
          }
        ],
        pagination: {
          page: 1,
          pageSize: 25,
          total: 2,
          totalPages: 1
        }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await financeService.getLedgerEntries({
        accountId: 'acc-1',
        startDate: '2023-01-01',
        endDate: '2023-01-31'
      });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/ledger', {
        page: 1,
        limit: 25,
        accountId: 'acc-1',
        startDate: '2023-01-01',
        endDate: '2023-01-31'
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(result.data.entries).toHaveLength(2);
    });
  });
  
  describe('getIncomeByCategory method', () => {
    it('should fetch income breakdown by category', async () => {
      const mockResponse = [
        { category: 'Sales', amount: 12000 },
        { category: 'Services', amount: 5000 },
        { category: 'Other Income', amount: 1000 }
      ];
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await financeService.getIncomeByCategory({
        startDate: '2023-01-01',
        endDate: '2023-12-31'
      });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/analytics/income-by-category', {
        startDate: '2023-01-01',
        endDate: '2023-12-31'
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(result.data).toHaveLength(3);
    });
  });
  
  describe('getExpenseByCategory method', () => {
    it('should fetch expense breakdown by category', async () => {
      const mockResponse = [
        { category: 'Purchases', amount: 6000 },
        { category: 'Rent', amount: 2000 },
        { category: 'Utilities', amount: 1000 },
        { category: 'Salaries', amount: 4000 }
      ];
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await financeService.getExpenseByCategory({
        startDate: '2023-01-01',
        endDate: '2023-12-31'
      });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/analytics/expense-by-category', {
        startDate: '2023-01-01',
        endDate: '2023-12-31'
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(result.data).toHaveLength(4);
    });
  });
  
  describe('getIncomeVsExpenseMonthly method', () => {
    it('should fetch income vs expense monthly comparison', async () => {
      const mockResponse = {
        months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        income: [12000, 13000, 14000, 13500, 14500, 15000],
        expense: [7000, 7500, 7800, 8000, 8200, 8500]
      };
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await financeService.getIncomeVsExpenseMonthly({ months: 6 });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/analytics/income-vs-expense-monthly', {
        months: 6
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(result.data.months).toHaveLength(6);
      expect(result.data.income).toHaveLength(6);
      expect(result.data.expense).toHaveLength(6);
    });
  });
  
  describe('getCashFlowProjection method', () => {
    it('should fetch cash flow projection data', async () => {
      const mockResponse = {
        months: ['Feb', 'Mar', 'Apr'],
        projected: [16000, 17000, 18000],
        actual: [15500, null, null]
      };
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await financeService.getCashFlowProjection({ months: 3 });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/finance/analytics/cash-flow-projection', {
        months: 3
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(result.data.months).toHaveLength(3);
      expect(result.data.projected).toHaveLength(3);
    });
  });
});
