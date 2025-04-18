import axios from 'axios';
import { handleApiError } from '../utils/errorHandler';
import { IncomeStatement, BalanceSheet, CashFlow, TaxSummary, ReportData } from '../pages/api/finance/reports';

// Types for report requests
export interface ReportParams {
  type?: 'income-statement' | 'balance-sheet' | 'cash-flow' | 'tax' | 'all';
  period?: string;
  year?: string;
  month?: string;
  quarter?: string;
  branchId?: string;
  tenantId?: string;
  page?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

// Export formats
export type ExportFormat = 'csv' | 'excel' | 'pdf';

/**
 * Get financial reports based on parameters
 */
export const getReports = async (params: ReportParams): Promise<ReportData> => {
  try {
    const queryParams = new URLSearchParams();
    
    // Add all parameters to query string
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });
    
    const response = await axios.get(`/api/finance/reports?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error, 'Failed to fetch financial reports');
  }
};

/**
 * Export financial reports to various formats
 */
export const exportReports = async (
  params: ReportParams,
  format: ExportFormat
): Promise<Blob> => {
  try {
    const queryParams = new URLSearchParams();
    
    // Add all parameters to query string
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, String(value));
      }
    });
    
    // Add export format
    queryParams.append('format', format);
    
    const response = await axios.get(`/api/finance/reports/export?${queryParams.toString()}`, {
      responseType: 'blob'
    });
    
    return response.data;
  } catch (error) {
    throw handleApiError(error, `Failed to export financial reports to ${format}`);
  }
};

/**
 * Get a summary of all financial metrics for dashboard
 */
export const getFinancialSummary = async (
  period?: string,
  branchId?: string,
  tenantId?: string
): Promise<any> => {
  try {
    const queryParams = new URLSearchParams();
    
    if (period) queryParams.append('period', period);
    if (branchId) queryParams.append('branchId', branchId);
    if (tenantId) queryParams.append('tenantId', tenantId);
    
    const response = await axios.get(`/api/finance/summary?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    throw handleApiError(error, 'Failed to fetch financial summary');
  }
};
