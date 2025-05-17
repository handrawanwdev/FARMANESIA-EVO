import http from './api';
import { 
  FinancialData, 
  Transaction, 
  TransactionCategory, 
  PaymentMethod, 
  FinancialReport, 
  TaxSummary, 
  PaginatedResponse,
  QueryOptions
} from '../types';

const FINANCE_API_PREFIX = '/finance';

const financeService = {
  // Financial Data
  getFinancialSummary: async (params?: any): Promise<FinancialData> => {
    try {
      return await http.get<FinancialData>(`${FINANCE_API_PREFIX}/summary`, { params });
    } catch (error) {
      console.error('Error fetching financial summary:', error);
      throw error;
    }
  },

  // Transactions
  getTransactions: async (options?: QueryOptions): Promise<PaginatedResponse<Transaction>> => {
    try {
      return await http.get<PaginatedResponse<Transaction>>(`${FINANCE_API_PREFIX}/transactions`, { 
        params: options 
      });
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  },

  getTransactionById: async (id: string): Promise<Transaction> => {
    try {
      return await http.get<Transaction>(`${FINANCE_API_PREFIX}/transactions/${id}`);
    } catch (error) {
      console.error(`Error fetching transaction ${id}:`, error);
      throw error;
    }
  },

  createTransaction: async (data: Partial<Transaction>): Promise<Transaction> => {
    try {
      return await http.post<Transaction>(`${FINANCE_API_PREFIX}/transactions`, data);
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  },

  updateTransaction: async (id: string, data: Partial<Transaction>): Promise<Transaction> => {
    try {
      return await http.put<Transaction>(`${FINANCE_API_PREFIX}/transactions/${id}`, data);
    } catch (error) {
      console.error(`Error updating transaction ${id}:`, error);
      throw error;
    }
  },

  deleteTransaction: async (id: string): Promise<void> => {
    try {
      await http.delete(`${FINANCE_API_PREFIX}/transactions/${id}`);
    } catch (error) {
      console.error(`Error deleting transaction ${id}:`, error);
      throw error;
    }
  },

  // Categories
  getTransactionCategories: async (type?: 'income' | 'expense'): Promise<TransactionCategory[]> => {
    try {
      const params = type ? { type } : {};
      return await http.get<TransactionCategory[]>(`${FINANCE_API_PREFIX}/categories`, { params });
    } catch (error) {
      console.error('Error fetching transaction categories:', error);
      throw error;
    }
  },

  // Payment Methods
  getPaymentMethods: async (): Promise<PaymentMethod[]> => {
    try {
      return await http.get<PaymentMethod[]>(`${FINANCE_API_PREFIX}/payment-methods`);
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      throw error;
    }
  },

  // Reports
  generateReport: async (reportType: string, params: any): Promise<FinancialReport> => {
    try {
      return await http.post<FinancialReport>(`${FINANCE_API_PREFIX}/reports/${reportType}`, params);
    } catch (error) {
      console.error(`Error generating ${reportType} report:`, error);
      throw error;
    }
  },

  getReport: async (id: string): Promise<FinancialReport> => {
    try {
      return await http.get<FinancialReport>(`${FINANCE_API_PREFIX}/reports/${id}`);
    } catch (error) {
      console.error(`Error fetching report ${id}:`, error);
      throw error;
    }
  },

  // Tax
  getTaxSummary: async (period: string): Promise<TaxSummary[]> => {
    try {
      return await http.get<TaxSummary[]>(`${FINANCE_API_PREFIX}/tax/summary`, { params: { period } });
    } catch (error) {
      console.error('Error fetching tax summary:', error);
      throw error;
    }
  },

  // Export/Import
  exportData: async (format: 'csv' | 'excel' | 'pdf', options: any): Promise<Blob> => {
    try {
      const response = await http.get<Blob>(
        `${FINANCE_API_PREFIX}/export/${format}`, 
        { 
          params: options,
          responseType: 'blob'
        }
      );
      return response;
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  },

  importData: async (file: File, options: any): Promise<{ success: boolean; message: string }> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      if (options) {
        Object.keys(options).forEach(key => {
          formData.append(key, options[key]);
        });
      }

      return await http.post<{ success: boolean; message: string }>(
        `${FINANCE_API_PREFIX}/import`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
    } catch (error) {
      console.error('Error importing data:', error);
      throw error;
    }
  },

  // Utility Methods
  formatCurrency: (amount: number, currency: string = 'IDR'): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  },

  formatDate: (date: Date | string, format: string = 'dd/MM/yyyy'): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    
    const pad = (num: number): string => num.toString().padStart(2, '0');
    
    const replacements: Record<string, string> = {
      'yyyy': d.getFullYear().toString(),
      'MM': pad(d.getMonth() + 1),
      'dd': pad(d.getDate()),
      'HH': pad(d.getHours()),
      'mm': pad(d.getMinutes()),
      'ss': pad(d.getSeconds()),
    };
    
    return format.replace(/yyyy|MM|dd|HH|mm|ss/g, match => replacements[match]);
  },
};

export default financeService;
