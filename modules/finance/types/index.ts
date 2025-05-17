// Common types for the finance module

export interface FinancialData {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  cashOnHand: number;
  accountsReceivable: number;
  accountsPayable: number;
  assetValue: number;
  inventoryValue: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  paymentMethod: string;
  referenceNumber?: string;
  status?: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface TransactionCategory {
  id: string;
  name: string;
  type: 'income' | 'expense';
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  accountNumber?: string;
  accountName?: string;
  bankName?: string;
  type: 'cash' | 'bank_transfer' | 'credit_card' | 'e_wallet' | 'other';
  createdAt?: string;
  updatedAt?: string;
}

export interface FinancialReport {
  id: string;
  title: string;
  description?: string;
  type: 'income_statement' | 'balance_sheet' | 'cash_flow' | 'tax' | 'custom';
  period: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
  startDate: string;
  endDate: string;
  data: any;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface TaxSummary {
  period: string;
  totalTax: number;
  paidTax: number;
  unpaidTax: number;
  taxType: 'ppn' | 'pph21' | 'pph23' | 'pph4-2' | 'ppn-import' | 'other';
  dueDate: string;
  status: 'paid' | 'unpaid' | 'overdue';
  details?: {
    description: string;
    amount: number;
    taxAmount: number;
  }[];
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: any;
}

export type SortDirection = 'asc' | 'desc';

export interface SortOption {
  field: string;
  direction: SortDirection;
}

export interface FilterOption {
  field: string;
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'contains' | 'in' | 'notIn' | 'between';
  value: any;
}

export interface QueryOptions {
  page?: number;
  pageSize?: number;
  sort?: SortOption[];
  filters?: FilterOption[];
  search?: string;
  includes?: string[];
}

// Utility types
type Nullable<T> = T | null | undefined;
type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
