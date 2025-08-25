/**
 * Inventory Service Tests
 * 
 * Test suite for the InventoryService implementation
 */

import { InventoryService, Product, StockMovement } from '../../services/inventory-service';
import { ApiService } from '../../services/api-service';
import { enhancedCache } from '../../services/enhanced-cache-service';

// Mock dependencies
jest.mock('../../services/api-service');
jest.mock('../../services/enhanced-cache-service');
jest.mock('../../services/circuit-breaker');

describe('InventoryService', () => {
  let inventoryService: InventoryService;
  let mockApiService: jest.Mocked<ApiService>;
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mock instances
    mockApiService = ApiService.getInstance() as jest.Mocked<ApiService>;
    
    // Create inventory service instance
    inventoryService = InventoryService.getInstance();
    
    // Performance mock
    jest.spyOn(global, 'performance').mockImplementation(() => ({
      now: jest.fn().mockReturnValue(100),
      mark: jest.fn(),
      measure: jest.fn(),
      getEntries: jest.fn(),
      getEntriesByName: jest.fn(),
      getEntriesByType: jest.fn(),
      clearMarks: jest.fn(),
      clearMeasures: jest.fn(),
      toJSON: jest.fn()
    } as unknown as Performance));
  });
  
  describe('getProducts method', () => {
    it('should fetch products with default parameters', async () => {
      // Mock response
      const mockProductsResponse = {
        products: [
          { id: '1', name: 'Product 1', category: 'medications', price: 10.99, stockQuantity: 100 },
          { id: '2', name: 'Product 2', category: 'equipment', price: 25.50, stockQuantity: 50 }
        ],
        pagination: { page: 1, pageSize: 25, total: 2, totalPages: 1 }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockProductsResponse);
      
      const result = await inventoryService.getProducts();
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/inventory/products', {
        page: 1,
        limit: 25,
        includeInactive: false
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockProductsResponse);
      expect(result.data.products).toHaveLength(2);
    });
    
    it('should apply filters correctly', async () => {
      // Mock response
      const mockProductsResponse = {
        products: [
          { id: '1', name: 'Paracetamol', category: 'medications', price: 5.99, stockQuantity: 10 }
        ],
        pagination: { page: 1, pageSize: 20, total: 1, totalPages: 1 }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockProductsResponse);
      
      const result = await inventoryService.getProducts({
        category: 'medications',
        lowStock: true,
        search: 'para',
        page: 1,
        pageSize: 20
      });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/inventory/products', {
        page: 1,
        limit: 20,
        includeInactive: false,
        category: 'medications',
        lowStock: true,
        search: 'para'
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockProductsResponse);
    });
    
    it('should return data from cache when available', async () => {
      // Mock cache hit
      const mockCacheData = {
        data: {
          products: [{ id: '1', name: 'Cached Product', category: 'medications', price: 15, stockQuantity: 75 }],
          pagination: { page: 1, pageSize: 25, total: 1, totalPages: 1 }
        },
        success: true,
        metadata: {
          timestamp: Date.now() - 60000 // 1 minute ago
        }
      };
      
      (enhancedCache.get as jest.Mock).mockReturnValueOnce({
        exists: true,
        expired: false,
        data: mockCacheData
      });
      
      const result = await inventoryService.getProducts();
      
      expect(enhancedCache.get).toHaveBeenCalled();
      expect(mockApiService.get).not.toHaveBeenCalled();
      expect(result.data).toEqual(mockCacheData.data);
      expect(result.metadata?.isFromCache).toBeTruthy();
    });
    
    it('should handle API errors properly', async () => {
      // Mock API error
      const mockError = {
        response: {
          status: 500,
          data: {
            message: 'Internal server error',
            code: 'SERVER_ERROR'
          }
        }
      };
      
      mockApiService.get.mockRejectedValueOnce(mockError);
      
      const result = await inventoryService.getProducts();
      
      expect(mockApiService.get).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('SERVER_ERROR');
      expect(result.error?.message).toBe('Internal server error');
    });
  });
  
  describe('getProductById method', () => {
    it('should fetch a single product by ID', async () => {
      const mockProduct = {
        id: '123',
        name: 'Test Product',
        description: 'Test Description',
        category: 'medications',
        price: 29.99,
        stockQuantity: 150,
        unit: 'box'
      };
      
      mockApiService.get.mockResolvedValueOnce(mockProduct);
      
      const result = await inventoryService.getProductById('123');
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/inventory/products/123', {});
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockProduct);
    });
    
    it('should handle product not found', async () => {
      const mockError = {
        response: {
          status: 404,
          data: {
            message: 'Product not found',
            code: 'NOT_FOUND'
          }
        }
      };
      
      mockApiService.get.mockRejectedValueOnce(mockError);
      
      const result = await inventoryService.getProductById('999');
      
      expect(mockApiService.get).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('NOT_FOUND');
    });
  });
  
  describe('createProduct method', () => {
    it('should create a new product successfully', async () => {
      const newProduct: Omit<Product, 'id'> = {
        name: 'New Medicine',
        description: 'New medicine description',
        category: 'medications',
        price: 15.75,
        cost: 10.25,
        stockQuantity: 50,
        unit: 'bottle',
        barcode: '1234567890'
      };
      
      const mockResponse = {
        ...newProduct,
        id: '456',
        createdAt: '2023-01-01T00:00:00Z',
        updatedAt: '2023-01-01T00:00:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockResponse);
      
      const result = await inventoryService.createProduct(newProduct);
      
      expect(mockApiService.post).toHaveBeenCalledWith(
        '/api/inventory/products',
        newProduct,
        undefined
      );
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(enhancedCache.clearNamespace).toHaveBeenCalled();
    });
    
    it('should handle validation errors', async () => {
      const invalidProduct = {
        // Missing required fields
        category: 'medications',
        price: -10 // Invalid price
      };
      
      const mockError = {
        response: {
          status: 400,
          data: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            details: {
              name: 'Name is required',
              price: 'Price must be positive'
            }
          }
        }
      };
      
      mockApiService.post.mockRejectedValueOnce(mockError);
      
      const result = await inventoryService.createProduct(invalidProduct as any);
      
      expect(mockApiService.post).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('VALIDATION_ERROR');
      expect(result.error?.details).toBeDefined();
    });
  });
  
  describe('updateProduct method', () => {
    it('should update a product successfully', async () => {
      const productId = '123';
      const updateData: Partial<Product> = {
        price: 19.99,
        stockQuantity: 75,
        description: 'Updated description'
      };
      
      const mockResponse = {
        id: productId,
        name: 'Existing Product',
        category: 'medications',
        ...updateData,
        updatedAt: '2023-01-02T00:00:00Z'
      };
      
      mockApiService.put.mockResolvedValueOnce(mockResponse);
      
      const result = await inventoryService.updateProduct(productId, updateData);
      
      expect(mockApiService.put).toHaveBeenCalledWith(
        '/api/inventory/products/123',
        updateData,
        undefined
      );
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(enhancedCache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('deleteProduct method', () => {
    it('should delete a product successfully', async () => {
      const productId = '123';
      const mockResponse = { success: true };
      
      mockApiService.delete.mockResolvedValueOnce(mockResponse);
      
      const result = await inventoryService.deleteProduct(productId);
      
      expect(mockApiService.delete).toHaveBeenCalledWith('/api/inventory/products/123', undefined);
      expect(result.success).toBeTruthy();
      expect(enhancedCache.clearNamespace).toHaveBeenCalled();
    });
  });
  
  describe('getStockMovements method', () => {
    it('should fetch stock movements with filters', async () => {
      const mockResponse = {
        movements: [
          {
            id: '1',
            productId: '123',
            product: { id: '123', name: 'Test Product', category: 'medications', price: 10, stockQuantity: 100 },
            quantity: 10,
            type: 'in',
            reason: 'Purchase',
            date: '2023-01-01',
            createdAt: '2023-01-01T00:00:00Z'
          },
          {
            id: '2',
            productId: '123',
            quantity: 5,
            type: 'out',
            reason: 'Sale',
            date: '2023-01-02',
            createdAt: '2023-01-02T00:00:00Z'
          }
        ],
        pagination: { page: 1, pageSize: 25, total: 2, totalPages: 1 },
        statistics: {
          totalIn: 10,
          totalOut: 5
        }
      };
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await inventoryService.getStockMovements({
        productId: '123',
        startDate: '2023-01-01',
        endDate: '2023-01-31'
      });
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/inventory/movements', {
        page: 1,
        limit: 25,
        productId: '123',
        startDate: '2023-01-01',
        endDate: '2023-01-31'
      });
      
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(result.data.movements).toHaveLength(2);
      expect(result.data.statistics).toBeDefined();
    });
  });
  
  describe('createStockMovement method', () => {
    it('should create a stock movement and invalidate product cache', async () => {
      const newMovement: Omit<StockMovement, 'id' | 'createdAt'> = {
        productId: '123',
        quantity: 15,
        type: 'in',
        reason: 'Restock',
        notes: 'Restock from supplier',
        date: '2023-01-15'
      };
      
      const mockResponse = {
        ...newMovement,
        id: '456',
        createdAt: '2023-01-15T00:00:00Z'
      };
      
      mockApiService.post.mockResolvedValueOnce(mockResponse);
      
      const result = await inventoryService.createStockMovement(newMovement);
      
      expect(mockApiService.post).toHaveBeenCalledWith(
        '/api/inventory/movements',
        newMovement,
        undefined
      );
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      
      // Should invalidate both movements cache and the specific product cache
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('inventory:movements');
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('inventory:products/123');
    });
  });
  
  describe('getLowStockProducts method', () => {
    it('should fetch low stock products', async () => {
      const mockResponse = [
        { id: '1', name: 'Low Stock Item 1', category: 'medications', price: 10, stockQuantity: 5 },
        { id: '2', name: 'Low Stock Item 2', category: 'equipment', price: 20, stockQuantity: 2 }
      ];
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await inventoryService.getLowStockProducts(10);
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/inventory/stock/low', { threshold: 10 });
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
      expect(result.data).toHaveLength(2);
    });
  });
  
  describe('getNearExpiryProducts method', () => {
    it('should fetch near expiry products', async () => {
      const mockResponse = [
        { 
          id: '1', 
          name: 'Expiring Medicine', 
          category: 'medications', 
          price: 10, 
          stockQuantity: 15,
          expiryDate: '2023-02-15' 
        }
      ];
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await inventoryService.getNearExpiryProducts(15);
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/inventory/stock/near-expiry', { days: 15 });
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
    });
  });
  
  describe('searchByBarcode method', () => {
    it('should find product by barcode', async () => {
      const mockResponse = {
        id: '123',
        name: 'Barcode Product',
        category: 'medications',
        price: 12.99,
        stockQuantity: 50,
        barcode: '9876543210'
      };
      
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await inventoryService.searchByBarcode('9876543210');
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/inventory/products/barcode', { barcode: '9876543210' });
      expect(result.success).toBeTruthy();
      expect(result.data).toEqual(mockResponse);
    });
    
    it('should handle barcode not found', async () => {
      const mockError = {
        response: {
          status: 404,
          data: {
            message: 'Product with this barcode not found',
            code: 'BARCODE_NOT_FOUND'
          }
        }
      };
      
      mockApiService.get.mockRejectedValueOnce(mockError);
      
      const result = await inventoryService.searchByBarcode('invalid-barcode');
      
      expect(mockApiService.get).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('BARCODE_NOT_FOUND');
    });
  });
});
