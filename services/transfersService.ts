import axios from 'axios';
import { handleApiError } from '@/utils/errorHandler';

// Types for the transfers service
export interface TransferAccount {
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

export interface TransferFilter {
  type?: string;
  startDate?: string;
  endDate?: string;
  sourceAccount?: string;
  destinationAccount?: string;
  minAmount?: number;
  maxAmount?: number;
  status?: string;
  search?: string;
  branchId?: string;
  tenantId?: string;
}

export interface TransferPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface TransfersResponse {
  transfers: Transfer[];
  accounts: TransferAccount[];
  pagination: TransferPagination;
}

export interface NewTransferData {
  sourceAccountId: string;
  destinationAccountId: string;
  amount: number;
  description?: string;
  branchId?: string;
  tenantId?: string;
}

const transfersService = {
  /**
   * Get transfers with filtering and pagination
   */
  async getTransfers(
    page: number = 1,
    limit: number = 10,
    filters: TransferFilter = {}
  ): Promise<TransfersResponse | null> {
    try {
      // Prepare query parameters
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      
      // Add filter parameters if they exist
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
      
      const response = await axios.get(`/api/finance/transfers?${params.toString()}`);
      
      if (response.data && response.data.success) {
        return response.data.data;
      }
      
      return null;
    } catch (error) {
      handleApiError(error, 'Failed to fetch transfers');
      return null;
    }
  },
  
  /**
   * Create a new transfer
   */
  async createTransfer(data: NewTransferData): Promise<Transfer | null> {
    try {
      const response = await axios.post('/api/finance/transfers', data);
      
      if (response.data && response.data.success) {
        return response.data.data.transfer;
      }
      
      return null;
    } catch (error) {
      handleApiError(error, 'Failed to create transfer');
      return null;
    }
  },
  
  /**
   * Export transfers to CSV or Excel
   */
  async exportTransfers(format: 'csv' | 'excel', filters: TransferFilter = {}): Promise<string | null> {
    try {
      // Prepare query parameters
      const params = new URLSearchParams({
        format
      });
      
      // Add filter parameters if they exist
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
      
      const response = await axios.get(
        `/api/finance/transfers/export?${params.toString()}`,
        { responseType: 'blob' }
      );
      
      if (response.data) {
        // Create a download URL and trigger download
        const blob = new Blob([response.data], {
          type: format === 'csv' 
            ? 'text/csv'
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        
        const url = URL.createObjectURL(blob);
        
        // Create filename with date
        const date = new Date().toISOString().split('T')[0];
        const filename = `transfers_${date}.${format}`;
        
        return url;
      }
      
      return null;
    } catch (error) {
      handleApiError(error, `Failed to export transfers as ${format.toUpperCase()}`);
      return null;
    }
  }
};

export default transfersService;
