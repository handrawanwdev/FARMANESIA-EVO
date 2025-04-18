import axios from 'axios';

/**
 * Scheduler API Service
 * Handles all API calls related to scheduling and shift management
 * Maintains the red-orange color scheme for UI elements
 */
export class SchedulerApiService {
  private baseUrl: string;
  private defaultErrorHandler: (error: any) => void;

  constructor() {
    this.baseUrl = '/api';
    this.defaultErrorHandler = (error) => {
      console.error('Scheduler API Error:', error);
      // You can add more sophisticated error handling here
    };
  }

  /**
   * Fetches shifts with optional filtering
   */
  async getShifts(options: {
    userId?: string;
    branchId?: string;
    status?: string;
    date?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    page?: number;
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.userId) params.append('userId', options.userId);
      if (options.branchId) params.append('branchId', options.branchId);
      if (options.status) params.append('status', options.status);
      if (options.date) params.append('date', options.date);
      if (options.startDate) params.append('startDate', options.startDate);
      if (options.endDate) params.append('endDate', options.endDate);
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.page) params.append('page', options.page.toString());

      const response = await axios.get(`${this.baseUrl}/scheduler/shifts?${params.toString()}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Return fallback data in case of error
      return {
        shifts: [],
        pagination: { total: 0, page: 1, limit: 50, pages: 0 }
      };
    }
  }

  /**
   * Creates or updates a shift
   */
  async saveShift(shift: any) {
    try {
      // Set appropriate status colors based on status to match red-orange theme
      if (shift.status && !shift.statusColor) {
        switch(shift.status) {
          case 'active':
            shift.statusColor = '#ef4444'; // Red for active shifts
            break;
          case 'scheduled':
            shift.statusColor = '#f97316'; // Orange for scheduled shifts
            break;
          case 'completed':
            shift.statusColor = '#a1a1aa'; // Gray for completed shifts
            break;
          default:
            shift.statusColor = '#f97316'; // Default orange
        }
      }

      const response = await axios.post(`${this.baseUrl}/scheduler/shifts`, shift);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Deletes a shift
   */
  async deleteShift(shiftId: string) {
    try {
      const response = await axios.delete(`${this.baseUrl}/scheduler/shifts?id=${shiftId}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Verifies if a user has an active shift
   * Critical for the POS system and inventory operations
   */
  async verifyActiveShift(userId: string, branchId: string = null) {
    try {
      const params = new URLSearchParams();
      params.append('userId', userId);
      params.append('status', 'active');
      if (branchId) params.append('branchId', branchId);

      const response = await axios.get(`${this.baseUrl}/scheduler/shifts?${params.toString()}`);
      
      if (response.data.shifts && response.data.shifts.length > 0) {
        const activeShift = response.data.shifts[0];
        return {
          hasActiveShift: true,
          shift: activeShift,
          message: 'User has an active shift'
        };
      }
      
      return {
        hasActiveShift: false,
        shift: null,
        message: 'No active shift found for this user'
      };
    } catch (error) {
      this.defaultErrorHandler(error);
      // Fallback response in case of API failure
      return {
        hasActiveShift: false,
        shift: null,
        message: 'Error verifying shift status. Assuming no active shift for safety.'
      };
    }
  }

  /**
   * Starts a new shift for a user
   */
  async startShift(userData: {
    userId: string;
    userName: string;
    userRole: string;
    branchId: string;
    branchName: string;
    notes?: string;
  }) {
    try {
      // Check if user already has an active shift
      const activeShiftCheck = await this.verifyActiveShift(userData.userId, userData.branchId);
      
      if (activeShiftCheck.hasActiveShift) {
        return {
          success: false,
          message: 'User already has an active shift',
          shift: activeShiftCheck.shift
        };
      }
      
      // Create new shift
      const now = new Date();
      const shift = {
        userId: userData.userId,
        userName: userData.userName,
        userRole: userData.userRole,
        branchId: userData.branchId,
        branchName: userData.branchName,
        startTime: now.toISOString(),
        endTime: null, // Will be set when shift ends
        status: 'active',
        statusColor: '#ef4444', // Red for active shifts to match theme
        notes: userData.notes || 'Shift started',
        createdBy: userData.userId
      };
      
      const response = await this.saveShift(shift);
      
      return {
        success: true,
        message: 'Shift started successfully',
        shift: response.shift
      };
    } catch (error) {
      this.defaultErrorHandler(error);
      return {
        success: false,
        message: 'Failed to start shift',
        error: error.message
      };
    }
  }

  /**
   * Ends an active shift for a user
   */
  async endShift(shiftId: string, userId: string) {
    try {
      // Get current shift details
      const params = new URLSearchParams();
      params.append('id', shiftId);
      
      const response = await axios.get(`${this.baseUrl}/scheduler/shifts?${params.toString()}`);
      
      if (!response.data || !response.data.shifts || response.data.shifts.length === 0) {
        return {
          success: false,
          message: 'Shift not found'
        };
      }
      
      const shift = response.data.shifts[0];
      
      // Verify it's an active shift
      if (shift.status !== 'active') {
        return {
          success: false,
          message: 'Cannot end a shift that is not active'
        };
      }
      
      // Verify the user is ending their own shift (except for admins/managers)
      if (shift.userId !== userId && !['ADMIN', 'MANAGER'].includes(shift.userRole)) {
        return {
          success: false,
          message: 'Unauthorized to end this shift'
        };
      }
      
      // Update the shift
      const now = new Date();
      const updatedShift = {
        ...shift,
        endTime: now.toISOString(),
        status: 'completed',
        statusColor: '#a1a1aa', // Gray for completed shifts
        notes: shift.notes + ' | Shift ended at ' + now.toLocaleString()
      };
      
      const updateResponse = await this.saveShift(updatedShift);
      
      return {
        success: true,
        message: 'Shift ended successfully',
        shift: updateResponse.shift
      };
    } catch (error) {
      this.defaultErrorHandler(error);
      return {
        success: false,
        message: 'Failed to end shift',
        error: error.message
      };
    }
  }

  /**
   * Gets tenant information including branch data
   */
  async getTenantInfo() {
    try {
      const response = await axios.get(`${this.baseUrl}/tenant-info`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Fallback with minimal branch information
      return {
        branches: [
          {
            id: 'BR-001',
            name: 'Apotek Pusat',
            status: 'active',
            statusColor: '#ef4444' // Red color for active branch
          }
        ],
        theme: {
          primaryColor: '#ef4444', // Red color
          secondaryColor: '#f97316', // Orange color
          accentColor: '#b91c1c' // Dark red color
        }
      };
    }
  }

  /**
   * Gets all users eligible for scheduling
   * In a real implementation, this would call a users API
   */
  async getSchedulableUsers() {
    try {
      // This is a mock implementation, should be replaced with real API call
      return [
        {
          id: 'U001',
          name: 'Kasir 01',
          role: 'CASHIER',
          email: 'cashier01@farmanesia.com'
        },
        {
          id: 'U002',
          name: 'Admin Gudang',
          role: 'STAFF',
          email: 'warehouse@farmanesia.com'
        },
        {
          id: 'U003',
          name: 'Kasir 02',
          role: 'CASHIER',
          email: 'cashier02@farmanesia.com'
        },
        {
          id: 'U004',
          name: 'Apoteker',
          role: 'PHARMACIST',
          email: 'pharmacist@farmanesia.com'
        }
      ];
    } catch (error) {
      this.defaultErrorHandler(error);
      return [];
    }
  }
}
