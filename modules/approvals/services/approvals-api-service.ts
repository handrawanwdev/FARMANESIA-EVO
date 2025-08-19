import { ApiService } from '@/services/api-service';

/**
 * Approvals API Service
 * Handles all API calls related to approvals management
 * Menggunakan implementasi Sequelize untuk persistensi data
 * Maintains red-orange color scheme for status indicators
 */
export class ApprovalsApiService {
  private apiService: ApiService;
  private baseUrl: string;
  private defaultErrorHandler: (error: any) => void;

  constructor() {
    this.apiService = ApiService.getInstance();
    this.baseUrl = '';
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
      // Convert options to query params
      const params: Record<string, any> = {};
      if (options.type) params.type = options.type;
      if (options.status) params.status = options.status;
      if (options.urgency) params.urgency = options.urgency;
      if (options.startDate) params.startDate = options.startDate;
      if (options.endDate) params.endDate = options.endDate;
      if (options.limit) params.limit = options.limit;
      if (options.page) params.page = options.page;

      // Use ApiService instead of direct axios call for proper auth
      const response = await this.apiService.get('/approvals', params);
      return response.data || {
        pending: [],
        recent: []
      };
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
      // Use ApiService instead of direct axios call for proper auth
      const response = await this.apiService.put(`/approvals`, {
        id: approvalId,
        status,
        notes,
        approvedBy: 'Current User' // In a real implementation, this would come from the current user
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
    submittedBy: string;
    submitterRole: string;
    notes?: string;
    summary?: string;
    urgency: 'low' | 'medium' | 'high';
    relatedDataId?: string;
    relatedDataType?: string;
  }) {
    try {
      // Use ApiService instead of direct axios call for proper auth
      const response = await this.apiService.post(`/approvals`, approvalData);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Get a specific approval by ID
   */
  async getApprovalById(approvalId: string) {
    try {
      // Use ApiService instead of direct axios call for proper auth
      const response = await this.apiService.get(`/approvals`, { id: approvalId });
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }
  
  /**
   * Approve an item
   */
  async approveItem(approvalId: string, notes?: string) {
    return this.updateApprovalStatus(approvalId, 'approved', notes);
  }
  
  /**
   * Reject an item
   */
  async rejectItem(approvalId: string, notes?: string) {
    return this.updateApprovalStatus(approvalId, 'rejected', notes);
  }
}
