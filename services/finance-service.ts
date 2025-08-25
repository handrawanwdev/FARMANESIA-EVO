/**
 * Finance Service
 * 
 * Standardized service implementation for the finance module
 */

import { BaseService, ServiceResponse, BaseServiceOptions } from './base-service';

// Finance service options
interface FinanceServiceOptions extends BaseServiceOptions {
  defaultDateRange?: number; // Default date range in days
  defaultPageSize?: number;
}

// Common finance interfaces
export interface Transaction {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  description: string;
  category?: string;
  date: string;
  referenceNumber?: string;
  status: 'pending' | 'completed' | 'cancelled';
  attachments?: string[];
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionListResponse {
  transactions: Transaction[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface LedgerEntry {
  id: string;
  transactionId: string;
  accountId: string;
  amount: number;
  type: 'debit' | 'credit';
  date: string;
  description: string;
  category?: string;
  referenceNumber?: string;
  createdAt: string;
}

export interface LedgerEntryListResponse {
  entries: LedgerEntry[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  incomeByCategory: Array<{ category: string, amount: number }>;
  expenseByCategory: Array<{ category: string, amount: number }>;
  recentTransactions: Transaction[];
  accountBalances: Array<{ account: string, balance: number }>;
  periodComparison: {
    currentPeriod: {
      income: number;
      expense: number;
      profit: number;
    };
    previousPeriod: {
      income: number;
      expense: number;
      profit: number;
    };
    percentageChange: {
      income: number;
      expense: number;
      profit: number;
    };
  };
  incomeVsExpenseMonthly?: {
    months: string[];
    income: number[];
    expense: number[];
  };
}

/**
 * Finance Service Implementation
 */
export class FinanceService extends BaseService {
  private static instance: FinanceService;
  
  // Default finance service options
  private static defaultOptions: FinanceServiceOptions = {
    namespace: 'finance',
    baseEndpoint: '/api/finance',
    useCache: true,
    fallbackToOfflineData: true,
    defaultDateRange: 30,
    defaultPageSize: 25,
    cacheConfig: {
      ttl: 10 * 60 * 1000, // 10 minutes
      refreshThreshold: 60 * 1000, // Refresh 1 minute before expiry
      staleWhileRevalidate: true
    }
  };
  
  private constructor(options: Partial<FinanceServiceOptions> = {}) {
    super({ ...FinanceService.defaultOptions, ...options });
  }
  
  /**
   * Get the singleton instance
   */
  public static getInstance(options: Partial<FinanceServiceOptions> = {}): FinanceService {
    if (!FinanceService.instance) {
      FinanceService.instance = new FinanceService(options);
    }
    return FinanceService.instance;
  }
  
  /**
   * Get finance summary data
   */
  public async getSummary(params: {
    startDate?: string;
    endDate?: string;
    includeMonthlyComparison?: boolean;
  } = {}): Promise<ServiceResponse<FinanceSummary>> {
    const queryParams = {
      ...this.getDefaultDateRange(),
      includeMonthlyComparison: true,
      ...params
    };
    
    return this.get<FinanceSummary>('summary-real', queryParams);
  }
  
  /**
   * Get transactions with filtering and pagination
   */
  public async getTransactions(params: {
    page?: number;
    pageSize?: number;
    startDate?: string;
    endDate?: string;
    type?: 'income' | 'expense' | 'transfer';
    category?: string;
    status?: 'pending' | 'completed' | 'cancelled';
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}): Promise<ServiceResponse<TransactionListResponse>> {
    const queryParams = {
      page: params.page || 1,
      limit: params.pageSize || this.options.defaultPageSize,
      ...this.getDefaultDateRange(),
      ...params
    };
    
    return this.get<TransactionListResponse>('transactions', queryParams);
  }
  
  /**
   * Get a transaction by ID
   */
  public async getTransactionById(id: string): Promise<ServiceResponse<Transaction>> {
    return this.get<Transaction>(`transactions/${id}`);
  }
  
  /**
   * Create a new transaction
   */
  public async createTransaction(transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<ServiceResponse<Transaction>> {
    return this.create<Transaction>('transactions', transaction, {
      invalidateCache: true
    });
  }
  
  /**
   * Update an existing transaction
   */
  public async updateTransaction(id: string, transaction: Partial<Transaction>): Promise<ServiceResponse<Transaction>> {
    return this.update<Transaction>('transactions', id, transaction, {
      invalidateCache: true
    });
  }
  
  /**
   * Delete a transaction
   */
  public async deleteTransaction(id: string): Promise<ServiceResponse<{ success: boolean }>> {
    return this.delete<{ success: boolean }>('transactions', id);
  }
  
  /**
   * Get ledger entries with filtering and pagination
   */
  public async getLedgerEntries(params: {
    page?: number;
    pageSize?: number;
    startDate?: string;
    endDate?: string;
    accountId?: string;
    type?: 'debit' | 'credit';
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}): Promise<ServiceResponse<LedgerEntryListResponse>> {
    const queryParams = {
      page: params.page || 1,
      limit: params.pageSize || this.options.defaultPageSize,
      ...this.getDefaultDateRange(),
      ...params
    };
    
    return this.get<LedgerEntryListResponse>('ledger', queryParams);
  }
  
  /**
   * Get income breakdown by category
   */
  public async getIncomeByCategory(params: {
    startDate?: string;
    endDate?: string;
  } = {}): Promise<ServiceResponse<Array<{ category: string, amount: number }>>> {
    const queryParams = {
      ...this.getDefaultDateRange(),
      ...params
    };
    
    return this.get<Array<{ category: string, amount: number }>>('analytics/income-by-category', queryParams);
  }
  
  /**
   * Get expense breakdown by category
   */
  public async getExpenseByCategory(params: {
    startDate?: string;
    endDate?: string;
  } = {}): Promise<ServiceResponse<Array<{ category: string, amount: number }>>> {
    const queryParams = {
      ...this.getDefaultDateRange(),
      ...params
    };
    
    return this.get<Array<{ category: string, amount: number }>>('analytics/expense-by-category', queryParams);
  }
  
  /**
   * Get income vs expense monthly comparison
   */
  public async getIncomeVsExpenseMonthly(params: {
    months?: number;
  } = {}): Promise<ServiceResponse<{
    months: string[];
    income: number[];
    expense: number[];
  }>> {
    const queryParams = {
      months: params.months || 6
    };
    
    return this.get<{
      months: string[];
      income: number[];
      expense: number[];
    }>('analytics/income-vs-expense-monthly', queryParams);
  }
  
  /**
   * Get cash flow projection
   */
  public async getCashFlowProjection(params: {
    months?: number;
  } = {}): Promise<ServiceResponse<{
    months: string[];
    projected: number[];
    actual?: number[];
  }>> {
    const queryParams = {
      months: params.months || 3
    };
    
    return this.get<{
      months: string[];
      projected: number[];
      actual?: number[];
    }>('analytics/cash-flow-projection', queryParams);
  }
  
  /**
   * Helper to generate default date range
   */
  private getDefaultDateRange(): { startDate: string, endDate: string } {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (this.options as FinanceServiceOptions).defaultDateRange!);
    
    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    };
  }
}
