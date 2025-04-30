import { TaxTransaction, TaxEmployee, TaxPayment, TaxSummary } from '../types/tax';
import { apiService as api } from './api';

export interface TaxTransactionInput {
  transactionId: string;
  date: string | Date;
  type: string;
  description?: string;
  taxableAmount: number;
  taxAmount: number;
  taxRate: number;
  status?: string;
  reportedIn?: string;
  currencyId?: string;
}

export interface TaxEmployeeInput {
  employeeId: string;
  name: string;
  taxId: string;
  position?: string;
  department?: string;
  salary: number;
  allowances?: number;
  deductions?: number;
  taxableIncome: number;
  annualTax: number;
  monthlyTax: number;
}

export interface TaxPaymentInput {
  paymentId: string;
  type: string;
  description?: string;
  amount: number;
  date: string | Date;
  period: string;
  paymentMethodId?: string;
  referenceNumber?: string;
  status?: string;
  employeeId?: string;
}

export interface TaxTransactionFilters {
  type?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}

export interface TaxEmployeeFilters {
  name?: string;
  department?: string;
  page?: number;
  pageSize?: number;
}

export interface TaxPaymentFilters {
  type?: string;
  status?: string;
  period?: string;
  startDate?: string;
  endDate?: string;
  employeeId?: string;
  page?: number;
  pageSize?: number;
}

export interface TaxSummaryParams {
  year?: string | number;
  month?: string | number;
  quarter?: string | number;
  type?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

/**
 * Fetch tax transactions with optional filtering
 */
export const getTaxTransactions = async (filters: TaxTransactionFilters = {}): Promise<{
  data: TaxTransaction[];
  pagination: { total: number; page: number; pageSize: number; totalPages: number };
}> => {
  const response = await api.get<ApiResponse<TaxTransaction[]>>('/api/finance/tax/transactions', { 
    params: filters 
  });
  
  return {
    data: response.data || [],
    pagination: response.pagination || { total: 0, page: 1, pageSize: 10, totalPages: 0 }
  };
};

/**
 * Create a new tax transaction
 */
export const createTaxTransaction = async (transactionData: TaxTransactionInput): Promise<TaxTransaction | null> => {
  const response = await api.post<ApiResponse<TaxTransaction>>('/api/finance/tax/transactions', transactionData);
  return response.data || null;
};

/**
 * Fetch tax employees with optional filtering
 */
export const getTaxEmployees = async (filters: TaxEmployeeFilters = {}): Promise<{
  data: TaxEmployee[];
  pagination: { total: number; page: number; pageSize: number; totalPages: number };
}> => {
  const response = await api.get<ApiResponse<TaxEmployee[]>>('/api/finance/tax/employees', { 
    params: filters 
  });
  
  return {
    data: response.data || [],
    pagination: response.pagination || { total: 0, page: 1, pageSize: 10, totalPages: 0 }
  };
};

/**
 * Create a new tax employee
 */
export const createTaxEmployee = async (employeeData: TaxEmployeeInput): Promise<TaxEmployee | null> => {
  const response = await api.post<ApiResponse<TaxEmployee>>('/api/finance/tax/employees', employeeData);
  return response.data || null;
};

/**
 * Fetch tax payments with optional filtering
 */
export const getTaxPayments = async (filters: TaxPaymentFilters = {}): Promise<{
  data: TaxPayment[];
  pagination: { total: number; page: number; pageSize: number; totalPages: number };
}> => {
  const response = await api.get<ApiResponse<TaxPayment[]>>('/api/finance/tax/payments', { 
    params: filters 
  });
  
  return {
    data: response.data || [],
    pagination: response.pagination || { total: 0, page: 1, pageSize: 10, totalPages: 0 }
  };
};

/**
 * Create a new tax payment
 */
export const createTaxPayment = async (paymentData: TaxPaymentInput): Promise<TaxPayment | null> => {
  const response = await api.post<ApiResponse<TaxPayment>>('/api/finance/tax/payments', paymentData);
  return response.data || null;
};

/**
 * Get tax summary for a specific period
 */
export const getTaxSummary = async (params: TaxSummaryParams = {}): Promise<TaxSummary | null> => {
  const response = await api.get<ApiResponse<TaxSummary>>('/api/finance/tax/summary', { 
    params 
  });
  
  return response.data || null;
};
