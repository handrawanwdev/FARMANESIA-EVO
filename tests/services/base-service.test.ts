/**
 * Base Service Tests
 * 
 * Test suite for the BaseService implementation
 */

import { BaseService, ServiceResponse } from '../../services/base-service';
import { ApiService } from '../../services/api-service';
import { enhancedCache } from '../../services/enhanced-cache-service';
import { CircuitBreakerRegistry } from '../../services/circuit-breaker';

// Mock dependencies
jest.mock('../../services/api-service');
jest.mock('../../services/enhanced-cache-service');
jest.mock('../../services/circuit-breaker');

// Test implementation of BaseService for testing
class TestService extends BaseService {
  constructor() {
    super({
      namespace: 'test-service',
      baseEndpoint: '/api/test',
      useCache: true,
      fallbackToOfflineData: true
    });
  }
  
  // Expose protected methods for testing
  public testGet<T>(path: string, params = {}, options = {}) {
    return this.get<T>(path, params, options);
  }
  
  public testCreate<T>(path: string, data: any, options = {}) {
    return this.create<T>(path, data, options);
  }
  
  public testUpdate<T>(path: string, id: string, data: any, options = {}) {
    return this.update<T>(path, id, data, options);
  }
  
  public testDelete<T>(path: string, id: string, options = {}) {
    return this.delete<T>(path, id, options);
  }
  
  public testInvalidateCache(pathPattern: string) {
    return this.invalidateCache(pathPattern);
  }
  
  public testEmitEvent(eventName: string, payload: any) {
    return this.emitEvent(eventName, payload);
  }
  
  public testHandleRequestError<T>(error: any, path: string, startTime: number) {
    return this.handleRequestError<T>(error, path, startTime);
  }
}

describe('BaseService', () => {
  let testService: TestService;
  let mockApiService: jest.Mocked<ApiService>;
  let mockCircuitBreaker: jest.Mocked<CircuitBreakerRegistry>;
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mock instances
    mockApiService = ApiService.getInstance() as jest.Mocked<ApiService>;
    mockCircuitBreaker = CircuitBreakerRegistry.getInstance() as jest.Mocked<CircuitBreakerRegistry>;
    
    // Mock CircuitBreaker getCircuitBreaker
    mockCircuitBreaker.getCircuitBreaker = jest.fn().mockReturnValue({
      getState: jest.fn().mockReturnValue('CLOSED'),
      reset: jest.fn()
    });
    
    // Create test service instance
    testService = new TestService();
    
    // Reset mocks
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
  
  describe('get method', () => {
    it('should fetch data from API when cache is disabled', async () => {
      const mockResponse = { id: '123', name: 'Test Item' };
      mockApiService.get.mockResolvedValueOnce(mockResponse);
      
      const result = await testService.testGet<typeof mockResponse>(
        'items', 
        {}, 
        { useCache: false }
      );
      
      expect(mockApiService.get).toHaveBeenCalledWith('/api/test/items', {}, undefined);
      expect(result.data).toEqual(mockResponse);
      expect(result.success).toBeTruthy();
      expect(result.metadata?.isFromCache).toBeFalsy();
    });
    
    it('should return data from cache when available', async () => {
      const mockCacheData = {
        data: { id: '123', name: 'Cached Item' },
        success: true
      };
      
      (enhancedCache.get as jest.Mock).mockReturnValueOnce({
        exists: true,
        expired: false,
        data: mockCacheData
      });
      
      const result = await testService.testGet<typeof mockCacheData.data>('items');
      
      expect(enhancedCache.get).toHaveBeenCalled();
      expect(mockApiService.get).not.toHaveBeenCalled();
      expect(result.data).toEqual(mockCacheData.data);
      expect(result.metadata?.isFromCache).toBeTruthy();
    });
    
    it('should handle API errors properly', async () => {
      const mockError = {
        response: {
          status: 404,
          data: {
            message: 'Item not found',
            code: 'NOT_FOUND'
          }
        }
      };
      
      mockApiService.get.mockRejectedValueOnce(mockError);
      
      const result = await testService.testGet<any>('items/999');
      
      expect(mockApiService.get).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('NOT_FOUND');
      expect(result.error?.message).toBe('Item not found');
    });
    
    it('should handle network errors properly', async () => {
      const mockError = {
        request: {},
        message: 'Network Error'
      };
      
      mockApiService.get.mockRejectedValueOnce(mockError);
      
      const result = await testService.testGet<any>('items');
      
      expect(mockApiService.get).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('NETWORK_ERROR');
    });
  });
  
  describe('create method', () => {
    it('should create a resource via API', async () => {
      const mockData = { name: 'New Item', price: 10 };
      const mockResponse = { id: '123', ...mockData };
      
      mockApiService.post.mockResolvedValueOnce(mockResponse);
      
      const result = await testService.testCreate<typeof mockResponse>(
        'items',
        mockData
      );
      
      expect(mockApiService.post).toHaveBeenCalledWith(
        '/api/test/items',
        mockData,
        undefined
      );
      expect(result.data).toEqual(mockResponse);
      expect(result.success).toBeTruthy();
      expect(result.message).toBe('Resource created successfully');
    });
    
    it('should invalidate related cache after creation', async () => {
      const mockData = { name: 'New Item' };
      const mockResponse = { id: '123', ...mockData };
      
      mockApiService.post.mockResolvedValueOnce(mockResponse);
      
      await testService.testCreate<typeof mockResponse>(
        'items',
        mockData,
        { invalidateCache: true }
      );
      
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('test-service:items');
    });
    
    it('should handle API errors during creation', async () => {
      const mockData = { name: 'Invalid Item' };
      const mockError = {
        response: {
          status: 400,
          data: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            details: { name: 'Required' }
          }
        }
      };
      
      mockApiService.post.mockRejectedValueOnce(mockError);
      
      const result = await testService.testCreate<any>('items', mockData);
      
      expect(mockApiService.post).toHaveBeenCalled();
      expect(result.success).toBeFalsy();
      expect(result.error?.code).toBe('VALIDATION_ERROR');
      expect(result.error?.details).toBeDefined();
    });
  });
  
  describe('update method', () => {
    it('should update a resource via API', async () => {
      const mockId = '123';
      const mockData = { name: 'Updated Item', price: 15 };
      const mockResponse = { id: mockId, ...mockData };
      
      mockApiService.put.mockResolvedValueOnce(mockResponse);
      
      const result = await testService.testUpdate<typeof mockResponse>(
        'items',
        mockId,
        mockData
      );
      
      expect(mockApiService.put).toHaveBeenCalledWith(
        '/api/test/items/123',
        mockData,
        undefined
      );
      expect(result.data).toEqual(mockResponse);
      expect(result.success).toBeTruthy();
      expect(result.message).toBe('Resource updated successfully');
    });
    
    it('should invalidate both item and list caches after update', async () => {
      const mockId = '123';
      const mockData = { name: 'Updated Item' };
      const mockResponse = { id: mockId, ...mockData };
      
      mockApiService.put.mockResolvedValueOnce(mockResponse);
      
      await testService.testUpdate<typeof mockResponse>(
        'items',
        mockId,
        mockData,
        { invalidateCache: true }
      );
      
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('test-service:items/123');
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('test-service:items');
    });
  });
  
  describe('delete method', () => {
    it('should delete a resource via API', async () => {
      const mockId = '123';
      const mockResponse = { success: true };
      
      mockApiService.delete.mockResolvedValueOnce(mockResponse);
      
      const result = await testService.testDelete<typeof mockResponse>(
        'items',
        mockId
      );
      
      expect(mockApiService.delete).toHaveBeenCalledWith(
        '/api/test/items/123',
        undefined
      );
      expect(result.data).toEqual(mockResponse);
      expect(result.success).toBeTruthy();
      expect(result.message).toBe('Resource deleted successfully');
    });
    
    it('should invalidate both item and list caches after deletion', async () => {
      const mockId = '123';
      const mockResponse = { success: true };
      
      mockApiService.delete.mockResolvedValueOnce(mockResponse);
      
      await testService.testDelete<typeof mockResponse>(
        'items',
        mockId,
        { invalidateCache: true }
      );
      
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('test-service:items/123');
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('test-service:items');
    });
  });
  
  describe('service management', () => {
    it('should return service status', () => {
      const status = testService.getStatus();
      
      expect(status.isInitialized).toBeTruthy();
      expect(status.namespace).toBe('test-service');
      expect(status.circuitBreakerStatus).toBe('CLOSED');
    });
    
    it('should reset service state', () => {
      testService.reset();
      
      expect(enhancedCache.clearNamespace).toHaveBeenCalledWith('test-service');
      expect(mockCircuitBreaker.getCircuitBreaker).toHaveBeenCalled();
    });
  });
  
  describe('event system', () => {
    it('should register event handlers', () => {
      const mockHandler = jest.fn();
      const unsubscribe = testService.onEvent('test-event', mockHandler);
      
      testService.testEmitEvent('test-event', { test: true });
      
      expect(mockHandler).toHaveBeenCalled();
      expect(typeof unsubscribe).toBe('function');
    });
    
    it('should unsubscribe event handlers', () => {
      const mockHandler = jest.fn();
      const unsubscribe = testService.onEvent('test-event', mockHandler);
      
      unsubscribe();
      testService.testEmitEvent('test-event', { test: true });
      
      expect(mockHandler).not.toHaveBeenCalled();
    });
  });
});
