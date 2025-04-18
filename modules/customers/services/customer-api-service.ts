import axios from 'axios';

/**
 * Customer API Service
 * Handles all API calls related to customer management
 * Maintains red-orange color scheme for status indicators
 */
export class CustomerApiService {
  private baseUrl: string;
  private defaultErrorHandler: (error: any) => void;

  constructor() {
    this.baseUrl = '/api';
    this.defaultErrorHandler = (error) => {
      console.error('Customer API Error:', error);
      // You can add more sophisticated error handling here
    };
  }

  /**
   * Fetches customers with optional filtering
   */
  async getCustomers(options: {
    id?: string;
    search?: string;
    type?: string;
    limit?: number;
    page?: number;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.id) params.append('id', options.id);
      if (options.search) params.append('search', options.search);
      if (options.type) params.append('type', options.type);
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.page) params.append('page', options.page.toString());
      if (options.sortBy) params.append('sortBy', options.sortBy);
      if (options.sortDir) params.append('sortDir', options.sortDir);

      const response = await axios.get(`${this.baseUrl}/customers?${params.toString()}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Return fallback data in case of error
      return {
        customers: [],
        pagination: { total: 0, page: 1, limit: 50, pages: 0 }
      };
    }
  }

  /**
   * Creates or updates a customer
   */
  async saveCustomer(customer: any) {
    try {
      // Set status color based on customer type to match red-orange theme
      if (customer.type && !customer.statusColor) {
        switch(customer.type) {
          case 'premium':
            customer.statusColor = '#ef4444'; // Red for premium customers
            break;
          case 'corporate':
            customer.statusColor = '#b91c1c'; // Dark red for corporate customers
            break;
          default:
            customer.statusColor = '#f97316'; // Orange for regular customers
        }
      }

      const response = await axios.post(`${this.baseUrl}/customers`, customer);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Deletes a customer
   */
  async deleteCustomer(customerId: string) {
    try {
      const response = await axios.delete(`${this.baseUrl}/customers?id=${customerId}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Updates customer points after purchase
   */
  async updateCustomerPoints(customerId: string, pointsToAdd: number, transactionId: string) {
    try {
      // First get current customer data
      const customerData = await this.getCustomers({ id: customerId });
      
      if (!customerData || !customerData.customers || customerData.customers.length === 0) {
        throw new Error('Customer not found');
      }
      
      const customer = customerData.customers[0];
      const currentPoints = customer.points || 0;
      const newPoints = currentPoints + pointsToAdd;
      
      // Update customer with new points
      const updatedCustomer = {
        ...customer,
        points: newPoints,
        lastVisit: new Date().toISOString().split('T')[0],
        totalSpent: (customer.totalSpent || 0) + (pointsToAdd * 1000) // Simplified calculation
      };
      
      const response = await this.saveCustomer(updatedCustomer);
      
      return {
        success: true,
        customerId,
        previousPoints: currentPoints,
        pointsAdded: pointsToAdd,
        newPoints,
        transactionId
      };
    } catch (error) {
      this.defaultErrorHandler(error);
      return {
        success: false,
        customerId,
        message: 'Failed to update customer points',
        error: error.message
      };
    }
  }

  /**
   * Gets a customer's purchase history
   * This would integrate with the sales/transactions module in a full implementation
   */
  async getCustomerPurchaseHistory(customerId: string, limit = 10) {
    try {
      // This is a mock implementation, should be replaced with real API call
      // Simulating red-orange color indicators for transaction status
      return {
        transactions: [
          {
            id: 'TRX-2025-0010',
            date: '2025-04-15',
            amount: 125000,
            items: 3,
            status: 'completed',
            statusColor: '#ef4444', // Red color to match theme
            paymentMethod: 'cash'
          },
          {
            id: 'TRX-2025-0005',
            date: '2025-04-05',
            amount: 75000,
            items: 2,
            status: 'completed',
            statusColor: '#ef4444', // Red color to match theme
            paymentMethod: 'card'
          },
          {
            id: 'TRX-2025-0001',
            date: '2025-03-28',
            amount: 50000,
            items: 1,
            status: 'completed',
            statusColor: '#ef4444', // Red color to match theme
            paymentMethod: 'cash'
          }
        ],
        pagination: {
          total: 3,
          page: 1,
          limit: 10,
          pages: 1
        }
      };
    } catch (error) {
      this.defaultErrorHandler(error);
      return {
        transactions: [],
        pagination: { total: 0, page: 1, limit: 10, pages: 0 }
      };
    }
  }

  /**
   * Gets a customer's prescription history
   * This would integrate with the pharmacy module in a full implementation
   */
  async getCustomerPrescriptionHistory(customerId: string, limit = 10) {
    try {
      // This is a mock implementation, should be replaced with real API call
      // Using red-orange colors for status indicators
      return {
        prescriptions: [
          {
            id: 'PRE-2025-003',
            date: '2025-04-10',
            doctor: 'dr. Andi Wijaya',
            status: 'filled',
            statusColor: '#ef4444', // Red for filled prescriptions to match theme
            medications: ['Amoxicillin 500mg', 'Paracetamol 500mg'],
            notes: 'Take 3 times daily after meals'
          },
          {
            id: 'PRE-2025-001',
            date: '2025-03-15',
            doctor: 'dr. Siti Fatimah',
            status: 'filled',
            statusColor: '#ef4444', // Red for filled prescriptions to match theme
            medications: ['Metformin 500mg', 'Glimepiride 2mg'],
            notes: 'Take as directed'
          }
        ],
        pagination: {
          total: 2,
          page: 1,
          limit: 10,
          pages: 1
        }
      };
    } catch (error) {
      this.defaultErrorHandler(error);
      return {
        prescriptions: [],
        pagination: { total: 0, page: 1, limit: 10, pages: 0 }
      };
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
