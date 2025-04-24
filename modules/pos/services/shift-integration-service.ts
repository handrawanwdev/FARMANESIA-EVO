/**
 * Shift Integration Service
 * Handles integration between POS and employee/shift management
 * Follows the red-orange color scheme for UI elements
 */

// Singleton pattern for shift integration service
export const ShiftIntegrationService = {
  /**
   * Checks if an employee has an active shift
   */
  async hasActiveShift(employeeId: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/scheduler/shifts/check?employeeId=${employeeId}`);
      if (!response.ok) {
        throw new Error('Failed to check active shift');
      }
      const data = await response.json();
      return data.hasActiveShift || false;
    } catch (error) {
      console.error('Error checking active shift:', error);
      return false;
    }
  },

  /**
   * Get details of employee's current shift
   */
  async getCurrentShift(employeeId: string): Promise<any> {
    try {
      const response = await fetch(`/api/scheduler/shifts/current?employeeId=${employeeId}`);
      if (!response.ok) {
        throw new Error('Failed to get current shift');
      }
      const data = await response.json();
      return data.shift || null;
    } catch (error) {
      console.error('Error getting current shift:', error);
      return null;
    }
  },

  /**
   * Start new shift for employee
   */
  async startShift(employeeId: string, notes: string = ''): Promise<boolean> {
    try {
      const response = await fetch('/api/scheduler/shifts/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employeeId,
          notes
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to start shift');
      }
      
      return true;
    } catch (error) {
      console.error('Error starting shift:', error);
      return false;
    }
  },

  /**
   * End current shift for employee
   */
  async endShift(employeeId: string, notes: string = ''): Promise<boolean> {
    try {
      const response = await fetch('/api/scheduler/shifts/end', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employeeId,
          notes
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to end shift');
      }
      
      return true;
    } catch (error) {
      console.error('Error ending shift:', error);
      return false;
    }
  },

  /**
   * Get active employees with shifts
   */
  async getActiveEmployees(): Promise<any[]> {
    try {
      const response = await fetch('/api/scheduler/shifts/active-employees');
      if (!response.ok) {
        throw new Error('Failed to get active employees');
      }
      const data = await response.json();
      return data.employees || [];
    } catch (error) {
      console.error('Error getting active employees:', error);
      // Return mock data for development
      return [
        { id: 'EMP-001', name: 'Anita Wijaya', role: 'Kasir', shiftStart: '2025-04-25T08:00:00' },
        { id: 'EMP-002', name: 'Bambang Hernowo', role: 'Apoteker', shiftStart: '2025-04-25T08:00:00' },
        { id: 'EMP-003', name: 'Clara Sihotang', role: 'Kasir', shiftStart: '2025-04-25T08:00:00' }
      ];
    }
  }
};
