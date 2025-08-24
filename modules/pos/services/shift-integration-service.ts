/**
 * Shift Integration Service
 * Handles integration between POS and employee/shift management
 * Follows the red-orange color scheme for UI elements
 */

// ShiftAPI for financial data
export const ShiftAPI = {
  /**
   * Get financial data for a shift
   */
  async getShiftFinancials(shiftId: string): Promise<any> {
    try {
      const response = await fetch(`/api/pos/shifts/financials?shiftId=${shiftId}`);
      if (!response.ok) {
        throw new Error('Failed to get shift financials');
      }
      const data = await response.json();
      return data.financials || {
        totalSales: 0,
        totalTransactions: 0,
        cashPayments: 0,
        cardPayments: 0,
        startingCash: 0,
        endingCash: 0
      };
    } catch (error) {
      console.error('Error getting shift financials:', error);
      // Return mock data for development
      return {
        totalSales: 1250000,
        totalTransactions: 15,
        cashPayments: 750000,
        cardPayments: 500000,
        startingCash: 500000,
        endingCash: 1250000
      };
    }
  }
};

// Singleton pattern for shift integration service
export const ShiftIntegrationService = {
  /**
   * Checks if an employee has an active shift
   */
  async hasActiveShift(employeeId: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/schedule/shifts/check?employeeId=${employeeId}`);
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
      const response = await fetch(`/api/schedule/shifts/current?employeeId=${employeeId}`);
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
      const response = await fetch('/api/schedule/shifts/start', {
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
      const response = await fetch('/api/schedule/shifts/end', {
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
      const response = await fetch('/api/schedule/shifts/active-employees');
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
  },

  /**
   * Get active shift employee details
   */
  async getActiveShiftEmployee(): Promise<any> {
    try {
      const response = await fetch('/api/schedule/shifts/active');
      if (!response.ok) {
        throw new Error('Failed to get active shift employee');
      }
      const data = await response.json();
      return data.data || null;
    } catch (error) {
      console.error('Error getting active shift employee:', error);
      // Return mock data for development
      return {
        employee: {
          id: 'EMP-001',
          name: 'Anita Wijaya',
          role: 'Kasir'
        },
        shift: {
          id: 'SH001',
          startTime: '08:00',
          endTime: '16:00'
        }
      };
    }
  },

  /**
   * Get next shift employee details
   */
  async getNextShiftEmployee(): Promise<any> {
    try {
      const response = await fetch('/api/schedule/shifts/next');
      if (!response.ok) {
        throw new Error('Failed to get next shift employee');
      }
      const data = await response.json();
      return data.data || null;
    } catch (error) {
      console.error('Error getting next shift employee:', error);
      // Return mock data for development
      return {
        employee: {
          id: 'EMP-003',
          name: 'Clara Sihotang',
          role: 'Kasir'
        },
        shift: {
          id: 'SH003',
          startTime: '16:00',
          endTime: '23:00'
        }
      };
    }
  },

  /**
   * Get all employees eligible for shifts
   */
  async getAllShiftEmployees(): Promise<any[]> {
    try {
      const response = await fetch('/api/schedule/employees/shift-eligible');
      if (!response.ok) {
        throw new Error('Failed to get shift eligible employees');
      }
      const data = await response.json();
      return data.employees || [];
    } catch (error) {
      console.error('Error getting shift eligible employees:', error);
      // Return mock data for development
      return [
        { id: 'EMP-001', name: 'Anita Wijaya', role: 'Kasir' },
        { id: 'EMP-002', name: 'Bambang Hernowo', role: 'Apoteker' },
        { id: 'EMP-003', name: 'Clara Sihotang', role: 'Kasir' },
        { id: 'EMP-004', name: 'Dian Sastro', role: 'Kasir' },
        { id: 'EMP-005', name: 'Eko Kurniawan', role: 'Manager' }
      ];
    }
  },

  /**
   * Close a shift with detailed information
   */
  async closeShift(closeData: any): Promise<boolean> {
    try {
      const response = await fetch('/api/schedule/shifts/close', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(closeData),
      });
      
      if (!response.ok) {
        throw new Error('Failed to close shift');
      }
      
      return true;
    } catch (error) {
      console.error('Error closing shift:', error);
      return false;
    }
  }
};
