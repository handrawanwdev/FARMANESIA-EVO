import axios from 'axios';

/**
 * Shift Integration Service
 * 
 * Handles all API interactions related to cashier shifts for the POS system
 */
class ShiftIntegrationService {
  /**
   * Check the current shift status for a user
   * @param {string} userId - The ID of the user to check shift status for
   * @param {string} branchId - The branch ID where the user is operating
   * @returns {Promise<Object>} - Shift status information
   */
  async checkShiftStatus(userId, branchId) {
    try {
      const response = await axios.get(`/api/pos/shifts/status`, {
        params: { userId, branchId }
      });
      return response.data;
    } catch (error) {
      console.error('Error checking shift status:', error);
      return {
        isActive: false,
        message: 'Error checking shift status',
        shiftData: null
      };
    }
  }

  /**
   * Start a new shift for a cashier
   * @param {Object} shiftData - Initial cash and other shift details
   * @returns {Promise<Object>} - New shift information
   */
  async startShift(shiftData) {
    try {
      const response = await axios.post(`/api/pos/shifts/start`, shiftData);
      return response.data;
    } catch (error) {
      console.error('Error starting shift:', error);
      throw new Error('Failed to start shift');
    }
  }

  /**
   * End the current active shift
   * @param {string} shiftId - The ID of the active shift
   * @param {Object} closeData - Final cash counts and reconciliation data
   * @returns {Promise<Object>} - Closed shift information with summary
   */
  async endShift(shiftId, closeData) {
    try {
      const response = await axios.post(`/api/pos/shifts/end`, {
        shiftId,
        ...closeData
      });
      return response.data;
    } catch (error) {
      console.error('Error ending shift:', error);
      throw new Error('Failed to end shift');
    }
  }

  /**
   * Get the history of shifts for reporting
   * @param {string} userId - Optional user ID to filter by
   * @param {string} branchId - Optional branch ID to filter by
   * @param {Object} dateRange - Optional date range for filtering
   * @returns {Promise<Array>} - List of shift records
   */
  async getShiftHistory(userId = null, branchId = null, dateRange = null) {
    try {
      const response = await axios.get(`/api/pos/shifts/history`, {
        params: { userId, branchId, dateRange }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching shift history:', error);
      return [];
    }
  }

  /**
   * Validate if user can perform POS operations based on shift status
   * @param {string} userId - The user ID to validate
   * @param {string} branchId - The branch where the user is operating
   * @returns {Promise<boolean>} - Whether the user is allowed to use POS
   */
  async validateShiftAccess(userId, branchId) {
    try {
      const status = await this.checkShiftStatus(userId, branchId);
      return status.isActive;
    } catch (error) {
      console.error('Shift validation error:', error);
      return false;
    }
  }
}

// Export as singleton
const shiftService = new ShiftIntegrationService();
export default shiftService;
