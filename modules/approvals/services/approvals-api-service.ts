import axios from 'axios';

/**
 * Approvals API Service
 * Handles all API calls related to approvals management
 * Menggunakan implementasi Sequelize untuk persistensi data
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
      return response.data.data || {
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
      const response = await axios.put(`${this.baseUrl}/approvals?id=${approvalId}`, {
        status,
        notes,
        approvedBy: 'Current User' // In a real implementation, this would come from the current user
      });
      
      return response.data.data;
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
      const response = await axios.post(`${this.baseUrl}/approvals`, approvalData);
      return response.data.data;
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
      const response = await axios.get(`${this.baseUrl}/approvals?id=${approvalId}`);
      return response.data.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }
}
