/**
 * Base Service
 * 
 * Standardized base service implementation that all module services
 * should extend to ensure consistent patterns and behavior
 */

import { ApiService } from './api-service';
import { enhancedCache, CacheConfig } from './enhanced-cache-service';
import { CircuitBreakerRegistry } from './circuit-breaker';
import { EventEmitter } from 'events';

// Standard response type for all services
export interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    isFromCache?: boolean;
    isFallback?: boolean;
    pagination?: {
      page: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
    timestamp?: number;
    processingTime?: number;
  };
}

// Base service options
export interface BaseServiceOptions {
  namespace: string;
  baseEndpoint: string;
  useCache?: boolean;
  cacheConfig?: Partial<CacheConfig>;
  fallbackToOfflineData?: boolean;
  retryConfig?: {
    maxRetries: number;
    retryDelay: number;
    exponentialBackoff?: boolean;
  };
  enableEvents?: boolean;
}

/**
 * Base Service class that all services should extend
 */
export abstract class BaseService<T = any> {
  // Default options
  protected static defaultOptions: BaseServiceOptions = {
    namespace: 'default',
    baseEndpoint: '/api',
    useCache: true,
    fallbackToOfflineData: true,
    retryConfig: {
      maxRetries: 3,
      retryDelay: 1000,
      exponentialBackoff: true
    },
    enableEvents: true
  };

  // Service properties
  protected apiService: ApiService;
  protected options: BaseServiceOptions;
  protected events: EventEmitter | null = null;
  protected circuitBreaker: CircuitBreakerRegistry;
  protected isInitialized = false;
  
  // Constructor
  constructor(options: Partial<BaseServiceOptions>) {
    this.options = { ...BaseService.defaultOptions, ...options };
    this.apiService = ApiService.getInstance();
    this.circuitBreaker = CircuitBreakerRegistry.getInstance();
    
    if (this.options.enableEvents) {
      this.events = new EventEmitter();
    }
    
    this.initialize();
  }
  
  /**
   * Initialize the service
   * Override this method to add custom initialization logic
   */
  protected initialize(): void {
    // Default initialization
    this.isInitialized = true;
    
    // Register service-specific error handlers
    if (this.events) {
      this.events.on('error', this.handleServiceError.bind(this));
    }
    
    // Log service initialization
    console.log(`[${this.options.namespace}] Service initialized`);
  }
  
  /**
   * Get a resource from the API with caching and error handling
   */
  protected async get<R>(
    path: string, 
    params: Record<string, any> = {}, 
    options: {
      useCache?: boolean;
      forceFresh?: boolean;
      customCacheKey?: string;
      customHeaders?: Record<string, string>;
    } = {}
  ): Promise<ServiceResponse<R>> {
    const startTime = performance.now();
    const endpoint = `${this.options.baseEndpoint}/${path}`;
    const useCache = options.useCache ?? this.options.useCache;
    
    try {
      // Generate cache key
      const cacheKey = options.customCacheKey || 
        `${endpoint}:${JSON.stringify(params)}`;
      
      // Try to get from cache first
      if (useCache && !options.forceFresh) {
        const cacheResult = enhancedCache.get<ServiceResponse<R>>(
          cacheKey, 
          {
            namespace: this.options.namespace,
            ...this.options.cacheConfig
          }
        );
        
        if (cacheResult.exists && !cacheResult.expired && cacheResult.data) {
          // Return cached response with metadata
          const cachedResponse = cacheResult.data;
          cachedResponse.metadata = {
            ...cachedResponse.metadata,
            isFromCache: true,
            timestamp: Date.now(),
            processingTime: 0
          };
          
          this.emitEvent('cache-hit', { path, cacheKey });
          return cachedResponse;
        }
      }
      
      // Make API request
      const response = await this.apiService.get<R>(
        endpoint, 
        params,
        options.customHeaders
      );
      
      // Calculate processing time
      const processingTime = performance.now() - startTime;
      
      // Format standardized response
      const serviceResponse: ServiceResponse<R> = {
        data: response,
        success: true,
        metadata: {
          isFromCache: false,
          timestamp: Date.now(),
          processingTime
        }
      };
      
      // Cache the response
      if (useCache) {
        enhancedCache.set(
          cacheKey, 
          serviceResponse, 
          {
            namespace: this.options.namespace,
            ...this.options.cacheConfig
          }
        );
      }
      
      this.emitEvent('api-success', { path, processingTime });
      return serviceResponse;
      
    } catch (error) {
      return this.handleRequestError<R>(error, path, startTime);
    }
  }
  
  /**
   * Create a resource via the API
   */
  protected async create<R>(
    path: string, 
    data: any, 
    options: {
      invalidateCache?: boolean;
      customHeaders?: Record<string, string>;
    } = {}
  ): Promise<ServiceResponse<R>> {
    const startTime = performance.now();
    const endpoint = `${this.options.baseEndpoint}/${path}`;
    
    try {
      // Make API request
      const response = await this.apiService.post<R>(
        endpoint, 
        data,
        options.customHeaders
      );
      
      // Calculate processing time
      const processingTime = performance.now() - startTime;
      
      // Format standardized response
      const serviceResponse: ServiceResponse<R> = {
        data: response,
        success: true,
        message: 'Resource created successfully',
        metadata: {
          timestamp: Date.now(),
          processingTime
        }
      };
      
      // Invalidate related cache if needed
      if (options.invalidateCache !== false) {
        this.invalidateCache(path);
      }
      
      this.emitEvent('resource-created', { path, id: (response as any).id });
      return serviceResponse;
      
    } catch (error) {
      return this.handleRequestError<R>(error, path, startTime);
    }
  }
  
  /**
   * Update a resource via the API
   */
  protected async update<R>(
    path: string, 
    id: string, 
    data: any, 
    options: {
      invalidateCache?: boolean;
      customHeaders?: Record<string, string>;
      partialUpdate?: boolean;
    } = {}
  ): Promise<ServiceResponse<R>> {
    const startTime = performance.now();
    const endpoint = `${this.options.baseEndpoint}/${path}/${id}`;
    
    try {
      // Make API request
      const response = await this.apiService.put<R>(
        endpoint, 
        data,
        options.customHeaders
      );
      
      // Calculate processing time
      const processingTime = performance.now() - startTime;
      
      // Format standardized response
      const serviceResponse: ServiceResponse<R> = {
        data: response,
        success: true,
        message: 'Resource updated successfully',
        metadata: {
          timestamp: Date.now(),
          processingTime
        }
      };
      
      // Invalidate related cache if needed
      if (options.invalidateCache !== false) {
        this.invalidateCache(`${path}/${id}`);
        this.invalidateCache(path); // Also invalidate list endpoints
      }
      
      this.emitEvent('resource-updated', { path, id });
      return serviceResponse;
      
    } catch (error) {
      return this.handleRequestError<R>(error, path, startTime);
    }
  }
  
  /**
   * Delete a resource via the API
   */
  protected async delete<R>(
    path: string, 
    id: string, 
    options: {
      invalidateCache?: boolean;
      customHeaders?: Record<string, string>;
    } = {}
  ): Promise<ServiceResponse<R>> {
    const startTime = performance.now();
    const endpoint = `${this.options.baseEndpoint}/${path}/${id}`;
    
    try {
      // Make API request
      const response = await this.apiService.delete<R>(
        endpoint,
        options.customHeaders
      );
      
      // Calculate processing time
      const processingTime = performance.now() - startTime;
      
      // Format standardized response
      const serviceResponse: ServiceResponse<R> = {
        data: response as R,
        success: true,
        message: 'Resource deleted successfully',
        metadata: {
          timestamp: Date.now(),
          processingTime
        }
      };
      
      // Invalidate related cache if needed
      if (options.invalidateCache !== false) {
        this.invalidateCache(`${path}/${id}`);
        this.invalidateCache(path); // Also invalidate list endpoints
      }
      
      this.emitEvent('resource-deleted', { path, id });
      return serviceResponse;
      
    } catch (error) {
      return this.handleRequestError<R>(error, path, startTime);
    }
  }
  
  /**
   * Handle API request errors
   */
  protected handleRequestError<R>(
    error: any, 
    path: string, 
    startTime: number
  ): ServiceResponse<R> {
    const processingTime = performance.now() - startTime;
    
    // Determine error details
    let errorCode = 'UNKNOWN_ERROR';
    let errorMessage = 'An unknown error occurred';
    let errorStatus = 500;
    let errorDetails = undefined;
    
    if (error.response) {
      // Server responded with an error
      errorStatus = error.response.status;
      errorMessage = error.response.data?.message || `Error: ${errorStatus}`;
      errorCode = error.response.data?.code || `API_ERROR_${errorStatus}`;
      errorDetails = error.response.data?.details;
    } else if (error.request) {
      // Request was made but no response
      errorCode = 'NETWORK_ERROR';
      errorMessage = 'Network error, no response received';
    } else {
      // Request setup error
      errorCode = 'REQUEST_SETUP_ERROR';
      errorMessage = error.message || 'Error setting up request';
    }
    
    // Log error
    console.error(`[${this.options.namespace}] API Error:`, {
      path,
      errorCode,
      errorMessage,
      errorStatus
    });
    
    // Emit error event
    this.emitEvent('api-error', {
      path,
      errorCode,
      errorMessage,
      errorStatus,
      processingTime
    });
    
    // Return standardized error response
    return {
      data: {} as R,
      success: false,
      error: {
        code: errorCode,
        message: errorMessage,
        details: errorDetails
      },
      metadata: {
        timestamp: Date.now(),
        processingTime
      }
    };
  }
  
  /**
   * Custom service error handler
   * Override this method for service-specific error handling
   */
  protected handleServiceError(error: any): void {
    console.error(`[${this.options.namespace}] Service Error:`, error);
  }
  
  /**
   * Emit an event if events are enabled
   */
  protected emitEvent(eventName: string, payload: any): void {
    if (this.events) {
      this.events.emit(eventName, {
        ...payload,
        namespace: this.options.namespace,
        timestamp: Date.now()
      });
    }
  }
  
  /**
   * Invalidate cache for a path or pattern
   */
  protected invalidateCache(pathPattern: string): void {
    enhancedCache.clearNamespace(`${this.options.namespace}:${pathPattern}`);
    this.emitEvent('cache-invalidated', { pathPattern });
  }
  
  /**
   * Subscribe to service events
   */
  public onEvent(eventName: string, handler: (payload: any) => void): () => void {
    if (!this.events) {
      console.warn(`Events are disabled for ${this.options.namespace} service`);
      return () => {}; // No-op unsubscribe
    }
    
    this.events.on(eventName, handler);
    
    // Return unsubscribe function
    return () => {
      this.events?.off(eventName, handler);
    };
  }
  
  /**
   * Get service status (health check)
   */
  public getStatus(): {
    isInitialized: boolean;
    namespace: string;
    circuitBreakerStatus: string;
  } {
    const serviceId = this.options.namespace;
    const circuitBreakerStatus = this.circuitBreaker.getCircuitBreaker(serviceId).getState();
    
    return {
      isInitialized: this.isInitialized,
      namespace: this.options.namespace,
      circuitBreakerStatus
    };
  }
  
  /**
   * Reset service (clear cache, reset circuit breaker)
   */
  public reset(): void {
    // Clear all cache for this service
    enhancedCache.clearNamespace(this.options.namespace);
    
    // Reset circuit breaker
    const serviceId = this.options.namespace;
    this.circuitBreaker.getCircuitBreaker(serviceId).reset();
    
    this.emitEvent('service-reset', {});
    console.log(`[${this.options.namespace}] Service reset complete`);
  }
}
