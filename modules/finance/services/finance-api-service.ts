import axios from 'axios';

/**
 * Finance API Service
 * Handles all API calls related to financial management
 * Maintains red-orange color scheme for visualizations and status indicators
 */
export class FinanceApiService {
  private baseUrl: string;
  private defaultErrorHandler: (error: any) => void;

  constructor() {
    this.baseUrl = '/api';
    this.defaultErrorHandler = (error) => {
      console.error('Finance API Error:', error);
      // You can add more sophisticated error handling here
    };
  }

  /**
   * Fetches financial summary data
   */
  async getFinancialSummary(options: {
    period?: string;
    branch?: string;
    tenantId?: string;
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.period) params.append('period', options.period);
      if (options.branch) params.append('branch', options.branch);
      if (options.tenantId) params.append('tenantId', options.tenantId);

      const response = await axios.get(`${this.baseUrl}/finance/summary?${params.toString()}`);
      
      // Cache the data for offline use
      localStorage.setItem('farmanesia_financial_summary', JSON.stringify({
        data: response.data,
        timestamp: new Date().toISOString()
      }));
      
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      
      // Try to get cached data if request fails
      const cachedData = localStorage.getItem('farmanesia_financial_summary');
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        // Only use cache if it's less than 24 hours old
        const cacheTime = new Date(parsed.timestamp).getTime();
        const now = new Date().getTime();
        const hoursDiff = (now - cacheTime) / (1000 * 60 * 60);
        
        if (hoursDiff < 24) {
          return parsed.data;
        }
      }
      
      // Return fallback data if no cache or cache is too old
      return {
        financialData: {
          totalIncome: 0,
          totalExpenses: 0,
          netProfit: 0,
          cashOnHand: 0,
          accountsReceivable: 0,
          accountsPayable: 0,
          assetValue: 0,
          inventoryValue: 0
        },
        invoiceDebtData: {
          totalUnpaid: 0,
          overdueInvoices: 0,
          upcomingDue: 0,
          totalInvoices: 0,
          overdueCount: 0,
          criticalOverdue: 0
        },
        partialPaymentData: [],
        branches: [],
        recentTransactions: []
      };
    }
  }

  /**
   * Fetches revenue data with optional filtering
   */
  async getRevenueData(options: {
    period?: string;
    branchId?: string;
    startDate?: string;
    endDate?: string;
    category?: string;
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.period) params.append('period', options.period);
      if (options.branchId) params.append('branchId', options.branchId);
      if (options.startDate) params.append('startDate', options.startDate);
      if (options.endDate) params.append('endDate', options.endDate);
      if (options.category) params.append('category', options.category);

      const response = await axios.get(`${this.baseUrl}/finance/revenue?${params.toString()}`);
      
      // Apply red-orange color scheme to charts if not already applied
      if (response.data.byCategory) {
        const redOrangeColors = ['#ef4444', '#f97316', '#fb923c', '#fca5a5', '#fee2e2'];
        response.data.byCategory = response.data.byCategory.map((item, index) => ({
          ...item,
          color: item.color || redOrangeColors[index % redOrangeColors.length]
        }));
      }
      
      if (response.data.byBranch) {
        const redOrangeColors = ['#ef4444', '#f97316', '#fb923c'];
        response.data.byBranch = response.data.byBranch.map((item, index) => ({
          ...item,
          color: item.color || redOrangeColors[index % redOrangeColors.length]
        }));
      }
      
      // Cache the data for offline use
      localStorage.setItem('farmanesia_revenue_data', JSON.stringify({
        data: response.data,
        timestamp: new Date().toISOString()
      }));
      
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      
      // Try to get cached data if request fails
      const cachedData = localStorage.getItem('farmanesia_revenue_data');
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        // Only use cache if it's less than 24 hours old
        const cacheTime = new Date(parsed.timestamp).getTime();
        const now = new Date().getTime();
        const hoursDiff = (now - cacheTime) / (1000 * 60 * 60);
        
        if (hoursDiff < 24) {
          return parsed.data;
        }
      }
      
      // Return fallback data if no cache or cache is too old
      return {
        summary: {
          totalRevenue: 0,
          previousPeriodRevenue: 0,
          percentageChange: 0,
          isIncrease: false,
          targetAchievement: 0,
          bestPerformingBranch: '',
          bestPerformingCategory: ''
        },
        byPeriod: [],
        byCategory: [],
        byBranch: [],
        recentTransactions: []
      };
    }
  }

  /**
   * Exports financial reports as PDF or Excel
   */
  async exportFinancialReport(options: {
    format: 'pdf' | 'excel';
    reportType: string;
    period?: string;
    startDate?: string;
    endDate?: string;
    branchId?: string;
  }) {
    try {
      const params = new URLSearchParams();
      params.append('format', options.format);
      params.append('reportType', options.reportType);
      if (options.period) params.append('period', options.period);
      if (options.startDate) params.append('startDate', options.startDate);
      if (options.endDate) params.append('endDate', options.endDate);
      if (options.branchId) params.append('branchId', options.branchId);

      const response = await axios.get(`${this.baseUrl}/finance/reports/export?${params.toString()}`, {
        responseType: 'blob'
      });
      
      // Create a blob URL and trigger download
      const blob = new Blob([response.data], { 
        type: options.format === 'pdf' ? 'application/pdf' : 'application/vnd.ms-excel' 
      });
      const url = window.URL.createObjectURL(blob);
      
      // Create download link and trigger click
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `Farmanesia_${options.reportType}_${new Date().toISOString().split('T')[0]}.${options.format}`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return { success: true, message: 'Report downloaded successfully' };
    } catch (error) {
      this.defaultErrorHandler(error);
      return { 
        success: false, 
        message: 'Failed to generate report. Please try again later.'
      };
    }
  }

  /**
   * Gets branch information for finance reporting
   */
  async getBranchesForReporting() {
    try {
      const response = await axios.get(`${this.baseUrl}/tenant-info`);
      return response.data.branches || [];
    } catch (error) {
      this.defaultErrorHandler(error);
      
      // Return fallback data
      return [
        {
          id: 'BR-001',
          name: 'Apotek Pusat - Jakarta',
          status: 'active',
          statusColor: '#ef4444' // Red color for active branch
        }
      ];
    }
  }

  /**
   * Gets tenant configuration including red-orange theme settings
   */
  async getTenantConfig() {
    try {
      const response = await axios.get(`${this.baseUrl}/tenant-info`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Return fallback theme configuration with red-orange scheme
      return {
        theme: {
          primaryColor: '#ef4444', // Red color
          secondaryColor: '#f97316', // Orange color
          accentColor: '#b91c1c', // Dark red color
          logoBackground: 'gradient-to-r from-red-600 to-orange-500'
        }
      };
    }
  }

  /**
   * Generate a financial dashboard URL based on user role
   * Follows the URL structure for different admin roles
   */
  generateFinanceDashboardUrl(userRole: string): string {
    switch (userRole) {
      case 'ADMIN':
        return '/admins/dashboard';
      case 'MANAGER':
        return '/admin/dashboard';
      case 'PHARMACIST':
        return '/inventory';
      case 'CASHIER':
        return '/pos/kasir';
      default:
        return '/dashboard';
    }
  }
}
