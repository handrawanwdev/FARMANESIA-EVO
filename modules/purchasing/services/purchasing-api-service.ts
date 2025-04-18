import axios from 'axios';

/**
 * Purchasing API Service
 * Handles all API calls related to purchasing management
 * Maintains red-orange color scheme for status indicators
 */
export class PurchasingApiService {
  private baseUrl: string;
  private defaultErrorHandler: (error: any) => void;

  constructor() {
    this.baseUrl = '/api';
    this.defaultErrorHandler = (error) => {
      console.error('Purchasing API Error:', error);
      // You can add more sophisticated error handling here
    };
  }

  /**
   * Fetches purchase orders with optional filtering
   */
  async getPurchaseOrders(options: {
    id?: string;
    status?: string;
    supplierId?: string;
    branchId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    page?: number;
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.id) params.append('id', options.id);
      if (options.status) params.append('status', options.status);
      if (options.supplierId) params.append('supplierId', options.supplierId);
      if (options.branchId) params.append('branchId', options.branchId);
      if (options.startDate) params.append('startDate', options.startDate);
      if (options.endDate) params.append('endDate', options.endDate);
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.page) params.append('page', options.page.toString());

      const response = await axios.get(`${this.baseUrl}/purchasing/orders?${params.toString()}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Return fallback data in case of error
      return {
        purchaseOrders: [],
        pagination: { total: 0, page: 1, limit: 50, pages: 0 }
      };
    }
  }

  /**
   * Creates or updates a purchase order
   */
  async savePurchaseOrder(order: any) {
    try {
      // Add default status colors for new orders that don't specify colors
      if (order.status && !order.statusColor) {
        switch(order.status) {
          case 'draft':
            order.statusColor = '#a1a1aa'; // Gray
            break;
          case 'ordered':
            order.statusColor = '#f97316'; // Orange
            break;
          case 'delivered':
            order.statusColor = '#16a34a'; // Green
            break;
          case 'cancelled':
            order.statusColor = '#dc2626'; // Red
            break;
          default:
            order.statusColor = '#f97316'; // Default orange
        }
      }
      
      if (order.paymentStatus && !order.paymentStatusColor) {
        switch(order.paymentStatus) {
          case 'draft':
            order.paymentStatusColor = '#a1a1aa'; // Gray
            break;
          case 'pending':
            order.paymentStatusColor = '#f97316'; // Orange
            break;
          case 'paid':
            order.paymentStatusColor = '#ef4444'; // Red to match theme
            break;
          case 'cancelled':
            order.paymentStatusColor = '#dc2626'; // Dark red
            break;
          default:
            order.paymentStatusColor = '#f97316'; // Default orange
        }
      }

      const response = await axios.post(`${this.baseUrl}/purchasing/orders`, order);
      
      // Update inventory if order is being delivered
      if (order.status === 'delivered' && order.items && order.items.length > 0) {
        try {
          // Import inventory service dynamically to avoid circular dependencies
          const { InventoryApiService } = await import('../../inventory/services/inventory-api-service');
          const inventoryService = new InventoryApiService();
          
          // Update stock for each item in the order
          for (const item of order.items) {
            if (item.received > 0) {
              await inventoryService.updateProductStock(
                item.productId,
                item.received,
                'in',
                { type: 'purchase', id: response.data.purchaseOrder.id }
              );
            }
          }
        } catch (inventoryError) {
          console.error('Failed to update inventory:', inventoryError);
          // Continue with the order creation/update even if inventory update fails
        }
      }
      
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Updates a purchase order status
   */
  async updatePurchaseOrderStatus(orderId: string, updates: any) {
    try {
      const response = await axios.put(`${this.baseUrl}/purchasing/orders?id=${orderId}`, updates);
      
      // If status changed to delivered, update inventory
      if (updates.status === 'delivered') {
        try {
          // First get the full order details
          const orderDetails = await this.getPurchaseOrders({ id: orderId });
          if (orderDetails && orderDetails.items && orderDetails.items.length > 0) {
            // Import inventory service dynamically to avoid circular dependencies
            const { InventoryApiService } = await import('../../inventory/services/inventory-api-service');
            const inventoryService = new InventoryApiService();
            
            // Update stock for each item in the order
            for (const item of orderDetails.items) {
              if (item.received > 0) {
                await inventoryService.updateProductStock(
                  item.productId,
                  item.received,
                  'in',
                  { type: 'purchase', id: orderId }
                );
              }
            }
          }
        } catch (inventoryError) {
          console.error('Failed to update inventory:', inventoryError);
          // Continue with the status update even if inventory update fails
        }
      }
      
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Deletes a draft purchase order
   */
  async deletePurchaseOrder(orderId: string) {
    try {
      const response = await axios.delete(`${this.baseUrl}/purchasing/orders?id=${orderId}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Fetches suppliers with optional filtering
   */
  async getSuppliers(options: {
    id?: string;
    search?: string;
    status?: string;
    category?: string;
    limit?: number;
    page?: number;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.id) params.append('id', options.id);
      if (options.search) params.append('search', options.search);
      if (options.status) params.append('status', options.status);
      if (options.category) params.append('category', options.category);
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.page) params.append('page', options.page.toString());
      if (options.sortBy) params.append('sortBy', options.sortBy);
      if (options.sortDir) params.append('sortDir', options.sortDir);

      const response = await axios.get(`${this.baseUrl}/purchasing/suppliers?${params.toString()}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Return fallback data in case of error
      return {
        suppliers: [],
        pagination: { total: 0, page: 1, limit: 50, pages: 0 }
      };
    }
  }

  /**
   * Creates or updates a supplier
   */
  async saveSupplier(supplier: any) {
    try {
      // Set default status color if not provided
      if (supplier.status && !supplier.statusColor) {
        supplier.statusColor = supplier.status === 'active' ? '#ef4444' : '#a1a1aa';
      }

      const response = await axios.post(`${this.baseUrl}/purchasing/suppliers`, supplier);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Updates a supplier's status
   */
  async updateSupplierStatus(supplierId: string, updates: any) {
    try {
      const response = await axios.put(`${this.baseUrl}/purchasing/suppliers?id=${supplierId}`, updates);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Deletes a supplier
   */
  async deleteSupplier(supplierId: string) {
    try {
      const response = await axios.delete(`${this.baseUrl}/purchasing/suppliers?id=${supplierId}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Gets inventory product information for purchasing
   */
  async getProductInfo(productId: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/inventory/products?id=${productId}`);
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
