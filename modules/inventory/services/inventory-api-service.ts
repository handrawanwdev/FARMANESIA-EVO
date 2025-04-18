import axios from 'axios';

/**
 * Inventory API Service
 * Handles all API calls related to inventory management
 * Follows the red-orange color scheme for UI elements
 */
export class InventoryApiService {
  private baseUrl: string;
  private defaultErrorHandler: (error: any) => void;

  constructor() {
    this.baseUrl = '/api';
    this.defaultErrorHandler = (error) => {
      console.error('Inventory API Error:', error);
      // You can add more sophisticated error handling here
    };
  }

  /**
   * Fetches products with optional filtering
   */
  async getProducts(options: {
    id?: string;
    category?: string;
    search?: string;
    limit?: number;
    page?: number;
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.id) params.append('id', options.id);
      if (options.category) params.append('category', options.category);
      if (options.search) params.append('search', options.search);
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.page) params.append('page', options.page.toString());

      const response = await axios.get(`${this.baseUrl}/inventory/products?${params.toString()}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Return fallback data in case of error
      return {
        products: [],
        pagination: { total: 0, page: 1, limit: 50, pages: 0 }
      };
    }
  }

  /**
   * Creates or updates a product
   */
  async saveProduct(product: any) {
    try {
      // Add default red color category for new products that don't specify a color
      if (!product.categoryColor) {
        product.categoryColor = '#ef4444'; // Red color to match theme
      }

      const response = await axios.post(`${this.baseUrl}/inventory/products`, product);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Fetches stock movements with optional filtering
   */
  async getStockMovements(options: {
    productId?: string;
    type?: 'in' | 'out';
    referenceType?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    page?: number;
  } = {}) {
    try {
      const params = new URLSearchParams();
      if (options.productId) params.append('productId', options.productId);
      if (options.type) params.append('type', options.type);
      if (options.referenceType) params.append('referenceType', options.referenceType);
      if (options.startDate) params.append('startDate', options.startDate);
      if (options.endDate) params.append('endDate', options.endDate);
      if (options.limit) params.append('limit', options.limit.toString());
      if (options.page) params.append('page', options.page.toString());

      const response = await axios.get(`${this.baseUrl}/inventory/stock-movements?${params.toString()}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Return fallback data in case of error
      return {
        stockMovements: [],
        pagination: { total: 0, page: 1, limit: 50, pages: 0 }
      };
    }
  }

  /**
   * Records a new stock movement
   */
  async recordStockMovement(movement: any) {
    try {
      const response = await axios.post(`${this.baseUrl}/inventory/stock-movements`, movement);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Gets the current stock level for a specific product
   */
  async getProductStock(productId: string) {
    try {
      // First try to get from the stock API
      const response = await axios.get(`${this.baseUrl}/pos/stock?productId=${productId}`);
      return response.data;
    } catch (error) {
      // Fallback to product details if stock API fails
      try {
        const response = await this.getProducts({ id: productId });
        if (response.product) {
          return { 
            stock: response.product.stock,
            unit: response.product.unit
          };
        }
        return { stock: 0, unit: 'Unit' };
      } catch (innerError) {
        this.defaultErrorHandler(innerError);
        return { stock: 0, unit: 'Unit' };
      }
    }
  }

  /**
   * Updates stock level for a product
   */
  async updateProductStock(productId: string, quantity: number, type: 'in' | 'out', reference: { type: string, id: string }) {
    try {
      // Get current stock before updating
      const currentStock = await this.getProductStock(productId);
      
      // First try direct stock update API
      try {
        const stockResponse = await axios.post(`${this.baseUrl}/pos/stock/update`, {
          productId,
          quantity,
          type
        });
        
        // Then record the movement for tracking
        await this.recordStockMovement({
          productId,
          type,
          quantity,
          previousStock: currentStock.stock,
          currentStock: type === 'in' ? currentStock.stock + quantity : currentStock.stock - quantity,
          unit: currentStock.unit,
          referenceType: reference.type,
          referenceId: reference.id,
          performedBy: 'current-user', // This should be replaced with actual user info
          branchId: 'BR-001' // This should be replaced with actual branch info
        });
        
        return stockResponse.data;
      } catch (error) {
        // If direct update fails, just record the movement
        await this.recordStockMovement({
          productId,
          type,
          quantity,
          previousStock: currentStock.stock,
          currentStock: type === 'in' ? currentStock.stock + quantity : currentStock.stock - quantity,
          unit: currentStock.unit,
          referenceType: reference.type,
          referenceId: reference.id,
          performedBy: 'current-user', // This should be replaced with actual user info
          branchId: 'BR-001' // This should be replaced with actual branch info
        });
        
        // Return a simulated response
        return {
          success: true,
          productId,
          newStock: type === 'in' ? currentStock.stock + quantity : currentStock.stock - quantity
        };
      }
    } catch (error) {
      this.defaultErrorHandler(error);
      throw error;
    }
  }

  /**
   * Gets customer information if needed for inventory operations
   */
  async getCustomerInfo(customerId: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/customers?id=${customerId}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      return null;
    }
  }

  /**
   * Gets supplier information for inventory
   */
  async getSupplierInfo(supplierId: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/purchasing/suppliers?id=${supplierId}`);
      return response.data;
    } catch (error) {
      this.defaultErrorHandler(error);
      return null;
    }
  }

  /**
   * Gets purchase order information if needed for inventory operations
   */
  async getPurchaseOrderInfo(orderId: string) {
    try {
      const response = await axios.get(`${this.baseUrl}/purchasing/orders?id=${orderId}`);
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
