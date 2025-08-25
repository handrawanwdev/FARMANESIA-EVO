/**
 * Inventory Service
 * 
 * Standardized service implementation for the inventory module
 */

import { BaseService, ServiceResponse, BaseServiceOptions } from './base-service';

// Inventory service options
interface InventoryServiceOptions extends BaseServiceOptions {
  includeInactive?: boolean;
  includeDeleted?: boolean;
  defaultPageSize?: number;
}

// Product interfaces
export interface Product {
  id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  cost?: number;
  stockQuantity: number;
  unit?: string;
  sku?: string;
  barcode?: string;
  expiryDate?: string;
  batchNumber?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductListResponse {
  products: Product[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// Stock movement interfaces
export interface StockMovement {
  id: string;
  productId: string;
  product?: Product;
  quantity: number;
  type: 'in' | 'out';
  reason: string;
  notes?: string;
  referenceNumber?: string;
  date: string;
  createdBy?: string;
  createdAt: string;
}

export interface StockMovementListResponse {
  movements: StockMovement[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  statistics?: {
    totalIn: number;
    totalOut: number;
  };
}

/**
 * Inventory Service Implementation
 */
export class InventoryService extends BaseService {
  private static instance: InventoryService;
  
  // Default inventory service options
  private static defaultOptions: InventoryServiceOptions = {
    namespace: 'inventory',
    baseEndpoint: '/api/inventory',
    useCache: true,
    fallbackToOfflineData: true,
    includeInactive: false,
    includeDeleted: false,
    defaultPageSize: 25,
    cacheConfig: {
      ttl: 15 * 60 * 1000, // 15 minutes
      refreshThreshold: 60 * 1000, // Refresh 1 minute before expiry
      staleWhileRevalidate: true
    }
  };
  
  private constructor(options: Partial<InventoryServiceOptions> = {}) {
    super({ ...InventoryService.defaultOptions, ...options });
  }
  
  /**
   * Get the singleton instance
   */
  public static getInstance(options: Partial<InventoryServiceOptions> = {}): InventoryService {
    if (!InventoryService.instance) {
      InventoryService.instance = new InventoryService(options);
    }
    return InventoryService.instance;
  }
  
  /**
   * Get product list with pagination and filtering
   */
  public async getProducts(params: {
    page?: number;
    pageSize?: number;
    category?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    lowStock?: boolean;
    includeInactive?: boolean;
  } = {}): Promise<ServiceResponse<ProductListResponse>> {
    // Set defaults
    const queryParams = {
      page: params.page || 1,
      limit: params.pageSize || this.options.defaultPageSize,
      includeInactive: params.includeInactive ?? this.options.includeInactive,
      ...params
    };
    
    return this.get<ProductListResponse>('products', queryParams);
  }
  
  /**
   * Get a single product by ID
   */
  public async getProductById(id: string): Promise<ServiceResponse<Product>> {
    return this.get<Product>(`products/${id}`);
  }
  
  /**
   * Create a new product
   */
  public async createProduct(product: Omit<Product, 'id'>): Promise<ServiceResponse<Product>> {
    return this.create<Product>('products', product, { 
      invalidateCache: true
    });
  }
  
  /**
   * Update an existing product
   */
  public async updateProduct(id: string, product: Partial<Product>): Promise<ServiceResponse<Product>> {
    return this.update<Product>('products', id, product, {
      invalidateCache: true
    });
  }
  
  /**
   * Delete a product
   */
  public async deleteProduct(id: string): Promise<ServiceResponse<{ success: boolean }>> {
    return this.delete<{ success: boolean }>('products', id);
  }
  
  /**
   * Get stock movements with pagination and filtering
   */
  public async getStockMovements(params: {
    page?: number;
    pageSize?: number;
    productId?: string;
    type?: 'in' | 'out';
    startDate?: string;
    endDate?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {}): Promise<ServiceResponse<StockMovementListResponse>> {
    // Set defaults
    const queryParams = {
      page: params.page || 1,
      limit: params.pageSize || this.options.defaultPageSize,
      ...params
    };
    
    return this.get<StockMovementListResponse>('movements', queryParams);
  }
  
  /**
   * Create a new stock movement
   */
  public async createStockMovement(movement: Omit<StockMovement, 'id' | 'createdAt'>): Promise<ServiceResponse<StockMovement>> {
    const response = await this.create<StockMovement>('movements', movement, {
      invalidateCache: true
    });
    
    // Also invalidate related product cache since stock quantity changed
    if (response.success && movement.productId) {
      this.invalidateCache(`products/${movement.productId}`);
    }
    
    return response;
  }
  
  /**
   * Get low stock products
   */
  public async getLowStockProducts(threshold?: number): Promise<ServiceResponse<Product[]>> {
    const params = threshold ? { threshold } : {};
    return this.get<Product[]>('stock/low', params);
  }
  
  /**
   * Get products near expiry
   */
  public async getNearExpiryProducts(daysThreshold: number = 30): Promise<ServiceResponse<Product[]>> {
    return this.get<Product[]>('stock/near-expiry', { days: daysThreshold });
  }
  
  /**
   * Search products by barcode
   */
  public async searchByBarcode(barcode: string): Promise<ServiceResponse<Product>> {
    return this.get<Product>('products/barcode', { barcode });
  }
  
  /**
   * Get stock value report
   */
  public async getStockValueReport(): Promise<ServiceResponse<{
    totalValue: number;
    itemCount: number;
    categoryBreakdown: Array<{ category: string, value: number, count: number }>;
  }>> {
    return this.get<any>('reports/stock-value');
  }
  
  /**
   * Update stock quantity directly
   */
  public async updateStockQuantity(productId: string, newQuantity: number, reason: string): Promise<ServiceResponse<Product>> {
    return this.create<Product>('stock/update-quantity', {
      productId,
      quantity: newQuantity,
      reason
    }, {
      invalidateCache: true
    });
  }
}
