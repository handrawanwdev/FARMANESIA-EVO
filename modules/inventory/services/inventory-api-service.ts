import { ApiService } from '@/services/api-service';
import { AxiosResponse } from 'axios';

/**
 * Inventory API Service
 * Handles all API calls related to inventory management
 * Follows the red-orange color scheme for UI elements
 */
export class InventoryApiService {
  private apiService: ApiService;
  private defaultErrorHandler: (error: any) => void;

  constructor() {
    this.apiService = ApiService.getInstance();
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
      // Convert options to query params
      const params: Record<string, any> = {};
      if (options.id) params.id = options.id;
      if (options.category) params.category = options.category;
      if (options.search) params.search = options.search;
      if (options.limit) params.limit = options.limit;
      if (options.page) params.page = options.page;

      const response = await this.apiService.get<{ products: any[], pagination: any }>('/inventory/products', params);
      return response;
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

      const response = await this.apiService.post<{ success: boolean, product: any }>('/inventory/products', product);
      return response;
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
      // Convert options to query params
      const params: Record<string, any> = {};
      if (options.productId) params.productId = options.productId;
      if (options.type) params.type = options.type;
      if (options.referenceType) params.referenceType = options.referenceType;
      if (options.startDate) params.startDate = options.startDate;
      if (options.endDate) params.endDate = options.endDate;
      if (options.limit) params.limit = options.limit;
      if (options.page) params.page = options.page;

      const response = await this.apiService.get<{ stockMovements: any[], pagination: any }>('/inventory/stock-movements', params);
      return response;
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
      const response = await this.apiService.post<{ success: boolean, movement: any }>('/inventory/stock-movements', movement);
      return response;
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
      const response = await this.apiService.get<{ stock: number, unit: string }>('/pos/stock', { productId });
      return response;
    } catch (error) {
      // Fallback to product details if stock API fails
      try {
        const response = await this.getProducts({ id: productId });
        if (response.products && response.products.length > 0) {
          const product = response.products[0];
          return { 
            stock: product.stock,
            unit: product.unit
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
        const stockResponse = await this.apiService.post<{ success: boolean, stock: number }>('/pos/stock/update', {
          productId,
          quantity,
          type
        });
        
        // Then record the movement for tracking
        await this.recordStockMovement({
          productId,
          type,
          quantity,
          referenceType: reference.type,
          referenceId: reference.id,
          previousStock: currentStock?.stock || 0,
          currentStock: stockResponse?.stock || 0,
          unit: currentStock?.unit || 'Unit',
          performedBy: 'current-user', // This should be replaced with actual user info
          branchId: 'BR-001' // This should be replaced with actual branch info
        });
        
        return stockResponse;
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
      const response = await this.apiService.get<{ customer: any }>('/customers', { id: customerId });
      return response;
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
      const response = await this.apiService.get<{ supplier: any }>('/purchasing/suppliers', { id: supplierId });
      return response;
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
      const response = await this.apiService.get<{ order: any }>('/purchasing/orders', { id: orderId });
      return response;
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
      const response = await this.apiService.get<{ theme: any }>('/tenant-info');
      return response;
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

  /**
   * Fetches product categories
   */
  async getCategories() {
    try {
      const response = await this.apiService.get<{ categories: any[] }>('/inventory/categories');
      return response.categories;
    } catch (error) {
      this.defaultErrorHandler(error);
      // Return fallback categories in case of error
      return [
        { id: 'cat1', name: 'Obat Resep', color: '#ef4444' },
        { id: 'cat2', name: 'Non-Resep', color: '#f97316' },
        { id: 'cat3', name: 'Alat Kesehatan', color: '#d97706' },
        { id: 'cat4', name: 'Vitamin & Suplemen', color: '#a855f7' },
        { id: 'cat5', name: 'Perawatan Tubuh', color: '#14b8a6' }
      ];
    }
  }
}
