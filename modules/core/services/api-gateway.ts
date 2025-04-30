import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Microservice URLs from environment variables
const API_GATEWAY_URL = process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:8080';
const INVENTORY_SERVICE_URL = process.env.NEXT_PUBLIC_INVENTORY_SERVICE_URL || `${API_GATEWAY_URL}/inventory`;
const PURCHASING_SERVICE_URL = process.env.NEXT_PUBLIC_PURCHASING_SERVICE_URL || `${API_GATEWAY_URL}/purchasing`;
const FINANCE_SERVICE_URL = process.env.NEXT_PUBLIC_FINANCE_SERVICE_URL || `${API_GATEWAY_URL}/finance`;
const POS_SERVICE_URL = process.env.NEXT_PUBLIC_POS_SERVICE_URL || `${API_GATEWAY_URL}/pos`;

// Maximum retry attempts
const MAX_RETRY_ATTEMPTS = 3;

// Retry delay in milliseconds
const RETRY_DELAY = 1000;

// Client timeout
const TIMEOUT = 10000;

/**
 * Service Type enum for identifying different microservices
 */
export enum ServiceType {
  INVENTORY = 'inventory',
  PURCHASING = 'purchasing',
  FINANCE = 'finance',
  POS = 'pos',
}

/**
 * API Gateway service for microservices communication
 * Handles routing, authentication, retries, and error handling
 */
export class ApiGatewayService {
  private static instance: ApiGatewayService;
  private token: string | null = null;
  
  private constructor() {
    // Get JWT from localStorage on client-side
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): ApiGatewayService {
    if (!ApiGatewayService.instance) {
      ApiGatewayService.instance = new ApiGatewayService();
    }
    return ApiGatewayService.instance;
  }
  
  /**
   * Set JWT token
   */
  public setToken(token: string): void {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }
  
  /**
   * Clear JWT token
   */
  public clearToken(): void {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }
  
  /**
   * Get service URL based on service type
   */
  private getServiceUrl(serviceType: ServiceType): string {
    switch (serviceType) {
      case ServiceType.INVENTORY:
        return INVENTORY_SERVICE_URL;
      case ServiceType.PURCHASING:
        return PURCHASING_SERVICE_URL;
      case ServiceType.FINANCE:
        return FINANCE_SERVICE_URL;
      case ServiceType.POS:
        return POS_SERVICE_URL;
      default:
        return API_GATEWAY_URL;
    }
  }
  
  /**
   * Create request config with auth header and defaults
   */
  private createRequestConfig(config?: AxiosRequestConfig): AxiosRequestConfig {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config?.headers
    };
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    return {
      ...config,
      headers,
      timeout: TIMEOUT,
    };
  }
  
  /**
   * Make API request with retry logic
   */
  private async makeRequest<T>(
    method: string, 
    serviceType: ServiceType, 
    endpoint: string, 
    data?: any, 
    config?: AxiosRequestConfig,
    retryCount = 0
  ): Promise<T> {
    const url = `${this.getServiceUrl(serviceType)}${endpoint}`;
    const requestConfig = this.createRequestConfig({
      ...config,
      method,
      url,
      data,
    });
    
    try {
      const response: AxiosResponse<T> = await axios(requestConfig);
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      
      // Check if request should be retried
      const shouldRetry = this.shouldRetryRequest(axiosError, retryCount);
      
      if (shouldRetry) {
        console.warn(`Retrying request to ${url}. Attempt ${retryCount + 1} of ${MAX_RETRY_ATTEMPTS}`);
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
        
        // Retry request
        return this.makeRequest<T>(method, serviceType, endpoint, data, config, retryCount + 1);
      }
      
      // Handle specific error cases
      this.handleRequestError(axiosError);
      
      // Re-throw the error for the caller to handle
      throw axiosError;
    }
  }
  
  /**
   * Determine if request should be retried
   */
  private shouldRetryRequest(error: AxiosError, retryCount: number): boolean {
    // Don't retry if we've reached max attempts
    if (retryCount >= MAX_RETRY_ATTEMPTS) {
      return false;
    }
    
    // Don't retry client errors (except specific cases like 408 Request Timeout)
    if (error.response && error.response.status >= 400 && error.response.status < 500) {
      return error.response.status === 408; // Only retry request timeout
    }
    
    // Retry server errors and network issues
    return (
      !error.response || // Network error
      error.response.status >= 500 || // Server error
      error.code === 'ECONNABORTED' // Timeout
    );
  }
  
  /**
   * Handle specific error cases like auth failures
   */
  private handleRequestError(error: AxiosError): void {
    // Handle unauthorized access
    if (error.response && error.response.status === 401) {
      this.clearToken();
      
      // Redirect to login page on client-side
      if (typeof window !== 'undefined') {
        window.location.href = '/login?session=expired';
      }
    }
  }
  
  /**
   * GET request
   */
  public async get<T>(serviceType: ServiceType, endpoint: string, config?: AxiosRequestConfig): Promise<T> {
    return this.makeRequest<T>('GET', serviceType, endpoint, undefined, config);
  }
  
  /**
   * POST request
   */
  public async post<T>(serviceType: ServiceType, endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.makeRequest<T>('POST', serviceType, endpoint, data, config);
  }
  
  /**
   * PUT request
   */
  public async put<T>(serviceType: ServiceType, endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.makeRequest<T>('PUT', serviceType, endpoint, data, config);
  }
  
  /**
   * PATCH request
   */
  public async patch<T>(serviceType: ServiceType, endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.makeRequest<T>('PATCH', serviceType, endpoint, data, config);
  }
  
  /**
   * DELETE request
   */
  public async delete<T>(serviceType: ServiceType, endpoint: string, config?: AxiosRequestConfig): Promise<T> {
    return this.makeRequest<T>('DELETE', serviceType, endpoint, data, config);
  }
}

export default ApiGatewayService.getInstance();
