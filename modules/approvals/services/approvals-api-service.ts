import axios from 'axios';

/**
 * Approvals API Service
 * Handles all API calls related to approvals management
 * Maintains red-orange color scheme for status indicators
 */
export class ApprovalsApiService {
  private baseUrl: string;
  private defaultErrorHandler: (error: any) => void;

  constructor() {
    this.baseUrl = '/api';
    this.defaultErrorHandler = (error) => {
      console.error('Approvals API Error:', error);
      // You can add more sophisticated error handling here
    };
  }

  /**
   * Fetches approvals data including pending and recent approvals
   */
  async getApprovals(options: {
    type?: string;
    status?: string;
    urgency?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    page?: number;
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.type) params.append('type', options.type);
      if (options.status) params.append('status', options.status);
      if (options.urgency) params.append('urgency', options.urgency);
      if (options.startDate) params.append('startDate', options.startDate);
      if (options.endDate) params.append('endDate', options.endDate);
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.page) params.append('page', options.page.toString());

      const response = await axios.get(`${this.baseUrl}/approvals?${params.toString()}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      
      // Return empty data structure in case of error
      return {
        pending: [],
        recent: []
      };
    }
  }

  /**
   * Updates an approval status (approve/reject)
   */
  async updateApprovalStatus(approvalId: string, status: 'approved' | 'rejected', notes?: string) {
    try {
      // Determine appropriate status color based on the red-orange theme
      let statusColor = '#ef4444'; // Default red for approved
      if (status === 'rejected') {
        statusColor = '#b91c1c'; // Dark red for rejected
      }

      const response = await axios.put(`${this.baseUrl}/approvals/${approvalId}`, {
        status,
        statusColor,
        notes,
        approvedAt: new Date().toISOString(),
        // In a real implementation, approvedBy would come from the current user
        approvedBy: 'Current User'
      });
      
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Submits a new approval request
   */
  async submitApproval(approvalData: {
    type: string;
    name: string;
    notes?: string;
    summary?: string;
    urgency: 'low' | 'medium' | 'high';
    relatedData?: any;
  }) {
    try {
      // Set appropriate urgency color based on level to match red-orange theme
      let urgencyColor = '#f97316'; // Default orange for medium urgency
      if (approvalData.urgency === 'high') {
        urgencyColor = '#ef4444'; // Red for high urgency
      } else if (approvalData.urgency === 'low') {
        urgencyColor = '#fb923c'; // Light orange for low urgency
      }

      const response = await axios.post(`${this.baseUrl}/approvals`, {
        ...approvalData,
        status: 'pending',
        statusColor: '#f97316', // Orange for pending
        urgencyColor,
        submittedAt: new Date().toISOString(),
        // In a real implementation, these would come from the current user
        submittedBy: 'Current User',
        submitterRole: 'Current Role'
      });
      
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Gets detailed approval information
   */
  async getApprovalDetails(approvalId: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/approvals/${approvalId}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Gets related module data based on approval type
   * For example, get purchase order details for a purchase_order approval
   */
  async getRelatedModuleData(approvalType: string, referenceId: string) {
    try {
      let endpoint = '';
      
      // Determine the appropriate API endpoint based on approval type
      switch (approvalType) {
        case 'purchase_order':
          endpoint = `/purchasing/orders?id=${referenceId}`;
          break;
        case 'stock_opname':
          endpoint = `/inventory/stock-opname?id=${referenceId}`;
          break;
        case 'schedule_change':
          endpoint = `/scheduler/shifts?id=${referenceId}`;
          break;
        case 'discount_program':
        case 'discount_rejection':
          endpoint = `/marketing/discounts?id=${referenceId}`;
          break;
        case 'price_change':
          endpoint = `/inventory/price-changes?id=${referenceId}`;
          break;
        case 'product_return':
          endpoint = `/inventory/returns?id=${referenceId}`;
          break;
        default:
          throw new Error('Unknown approval type');
      }
      
      const response = await axios.get(`${this.baseUrl}${endpoint}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      return null;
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
}
