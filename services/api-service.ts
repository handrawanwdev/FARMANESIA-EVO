import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { CacheManager } from './cache-manager';
import { jwtDecode } from 'jwt-decode';
import { circuitBreakerRegistry, CircuitState } from './circuit-breaker';

// Token diagnostics interface
interface TokenDiagnostics {
  isValid: boolean;
  expiresAt: number | null;
  timeRemaining: number | null;
  decoded: any | null;
  tokenState: 'valid' | 'expired' | 'invalid' | 'none';
}

/**
 * Central API Service
 * Provides unified access to all API endpoints with consistent error handling
 * Maintains the red-orange color scheme for status indicators
 */
export class ApiService {
  private static instance: ApiService;
  private baseUrl: string;
  private token: string | null = null;
  private tokenExpiresAt: number | null = null;
  private offlineQueue: Array<{ endpoint: string, method: string, data?: any }> = [];
  private networkListeners: Array<(isOnline: boolean) => void> = [];
  private cacheManager: CacheManager;
  private isOnline: boolean = navigator.onLine;
  private offlineMode: boolean = false;
  private refreshInProgress = false;
  private tokenRefreshInProgress = false;
  private pendingRequests = new Map<string, Promise<any>>();
  private pendingOperations: Array<{ method: string, url: string, data?: any, config?: AxiosRequestConfig }> = [];
  private retryCount = 0;
  private maxRetries = 3;
  private defaultCircuitBreakerOptions = {
    failureThreshold: 3,
    resetTimeout: 30000, // 30 seconds
    halfOpenSuccessThreshold: 1,
    maxRetryAttempts: 2,
    monitorInterval: 60000 // 1 minute
  };

  private constructor() {
    this.baseUrl = '/api';
    this.token = null;
    this.retryCount = 0;
    this.maxRetries = 3;
    this.cacheManager = CacheManager.getInstance();
    this.isOnline = typeof window !== 'undefined' ? navigator.onLine : true;
    this.offlineMode = typeof window !== 'undefined' ? !navigator.onLine : false;
    
    // Load any pending offline operations from localStorage
    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      
      const pendingOps = localStorage.getItem('farmanesia_offline_operations');
      if (pendingOps) {
        const parsedOps = JSON.parse(pendingOps);
        if (Array.isArray(parsedOps)) {
          this.pendingOperations = parsedOps;
        }
      }
    } catch (e) {
      console.error('Failed to load pending operations:', e);
    }
    
    // Initialize network listeners
    this.initializeNetworkListeners();
    
    // Set up request interceptor for auth
    axios.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers['Authorization'] = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
    
    // Set up response interceptor for error handling
    axios.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        return this.handleApiError(error);
      }
    );
  }
  
  /**
   * Singleton pattern to ensure only one instance
   */
  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }
  
  /**
   * Set auth token
   */
  /**
   * Set auth token and decode expiration time
   */
  public setToken(token: string): void {
    this.token = token;
    
    try {
      // Decode the token to extract expiration
      const decoded = jwtDecode<{exp?: number}>(token);
      if (decoded?.exp) {
        this.tokenExpiresAt = decoded.exp * 1000; // Convert to milliseconds
        
        // Log token information in development mode
        if (process.env.NODE_ENV !== 'production') {
          this.logTokenInfo();
        }
      } else {
        console.warn('Token does not contain expiration information');
        this.tokenExpiresAt = null;
      }
    } catch (error) {
      console.error('Failed to decode authentication token', error);
      this.tokenExpiresAt = null;
    }
  }
  
  /**
   * Clear auth token
   */
  /**
   * Clear auth token and expiration
   */
  public clearToken(): void {
    this.token = null;
    this.tokenExpiresAt = null;
    console.log('Auth token cleared');
  }
  
  /**
   * Generic GET request with caching and circuit breaker
   */
  public async get<T>(endpoint: string, params?: Record<string, any>, config?: AxiosRequestConfig): Promise<T> {
    // Extract module for circuit breaker service ID
    const serviceId = endpoint.split('/').slice(0, 2).join('/');
    const circuitBreaker = circuitBreakerRegistry.getBreaker(serviceId, this.defaultCircuitBreakerOptions);
    
    // Execute with circuit breaker protection
    return circuitBreaker.execute(async () => {
      try {
        // Check cache first
        const { data, expired, exists } = this.cacheManager.get(endpoint, params);
        
        // If we have valid cached data and we're not forcing a refresh, return it
        if (exists && !expired && !config?.headers?.['X-Farmanesia-Force-Refresh']) {
          return data;
        }
        
        // If we're offline but have expired data, use it as fallback
        if (!this.isOnline && exists) {
          console.warn(`Using expired cache for ${endpoint} while offline`);
          return data;
        }
        
        // Add auth token if available
        const headers = {
          ...config?.headers,
          ...(this.token ? { 'Authorization': `Bearer ${this.token}` } : {})
        };
        
        const response = await axios.get(`${this.baseUrl}${endpoint}`, {
          ...config,
          headers,
          params
        });
        
        // Update cache with fresh data
        this.cacheManager.set(endpoint, response.data, 30, params);
        
        return response.data;
      } catch (error) {
        // If network error and we have cached data (even if expired), use it
        if (axios.isAxiosError(error) && !error.response) {
          const cachedData = this.cacheManager.get(endpoint);
          if (cachedData.exists) {
            console.warn(`Using cached data for ${endpoint} due to network error`);
            return cachedData.data;
          }
        }
        
        throw this.processError(error);
      }
    });
  }
  
  /**
   * Generic POST request with offline support
   */
  public async post<T>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await axios.post<T>(`${this.baseUrl}${endpoint}`, data, config);
      
      // Invalidate cache for this endpoint as the data has changed
      this.cacheManager.clear(endpoint);
      
      return response.data;
    } catch (error) {
      // If network error and offline mode is enabled, queue operation for later
      if (axios.isAxiosError(error) && !error.response && !this.isOnline) {
        // Queue operation for when we're back online
        this.queueOfflineOperation({
          method: 'POST',
          url: `${this.baseUrl}${endpoint}`,
          data,
          config
        });
        
        // Return mock success response
        return {
          success: true,
          message: 'Operation queued for when you are back online',
          offlineQueued: true,
          timestamp: new Date().toISOString()
        } as any as T;
      }
      
      throw this.processError(error);
    }
  }
  
  /**
   * Generic PUT request
   */
  public async put<T>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await axios.put<T>(`${this.baseUrl}${endpoint}`, data, config);
      return response.data;
    } catch (error) {
      throw this.processError(error);
    }
  }
  
  /**
   * Generic DELETE request
   */
  public async delete<T>(endpoint: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await axios.delete<T>(`${this.baseUrl}${endpoint}`, config);
      return response.data;
    } catch (error) {
      throw this.processError(error);
    }
  }
  
  /**
   * Process and standardize errors
   */
  /**
   * Process a request error
   */
  private processError(error: any): Promise<never> {
    if (axios.isAxiosError(error)) {
      return this.handleApiError(error) as Promise<never>;
    }
    return Promise.reject(error);
  }
  
  /**
   * Get circuit breaker status for all services
   */
  public getCircuitBreakerStatus(): Record<string, any> {
    return circuitBreakerRegistry.getAllStats();
  }
  
  /**
   * Reset circuit breaker for a specific service
   */
  public resetCircuitBreaker(serviceId: string): void {
    circuitBreakerRegistry.resetBreaker(serviceId);
    console.info(`Circuit breaker for ${serviceId} has been reset`);
  }
  
  /**
   * Reset all circuit breakers
   */
  public resetAllCircuitBreakers(): void {
    circuitBreakerRegistry.resetAll();
    console.info('All circuit breakers have been reset');
  }
  
  /**
   * Handle API errors with retry logic, caching, and offline support
   */
  /**
   * Handle API errors with retry logic, caching, and offline support
   * Enhanced with token diagnostics
   */
  private async handleApiError(error: AxiosError): Promise<any> {
    // Extract service name for circuit breaker from URL if available
    const url = error.config?.url || 'unknown';
    const servicePath = url.replace(this.baseUrl, '').split('?')[0];
    const serviceId = servicePath.split('/').slice(0, 3).join('/');
    
    // If we have a network error, queue the request for when we're back online
    if (error.message === 'Network Error' && error.config) {
      const { url, method, data } = error.config;
      
      if (url && method) {
        const endpoint = url.replace(this.baseUrl, '');
        console.warn(`Network error for ${method} ${endpoint}. Queueing for when back online.`);
        
        this.offlineQueue.push({
          endpoint,
          method,
          data: data ? JSON.parse(data) : undefined
        });
        
        // Register the network error with the circuit breaker
        if (serviceId) {
          const breaker = circuitBreakerRegistry.getBreaker(serviceId, this.defaultCircuitBreakerOptions);
          // We don't await this since we're already handling the error
          breaker.getStats(); // Just to record the failure
        }
        
        return Promise.reject({
          isOfflineQueued: true,
          message: 'Request queued for when back online',
          originalError: error
        });
      }
    }
    
    // For authentication failures
    if (error.response && error.response.status === 401) {
      console.warn('Authentication failed (401):', error.config?.url || 'unknown endpoint');
      const tokenDiagnostics = this.getTokenDiagnostics();
      if (tokenDiagnostics.tokenState === 'expired' && !this.tokenRefreshInProgress) {
        console.warn('Token expired. Could attempt refresh.');
        this.clearToken();
        window.location.href = '/login?reason=token_expired';
      } else {
        this.clearToken();
        window.location.href = '/login?reason=auth_required';
      }
    }
    
    if (error.response && error.response.status === 403) {
      console.error('Access denied:', error.config?.url || 'unknown endpoint');
      this.logTokenInfo();
    }
    
    // Circuit breaker handling for 5xx errors
    if (error.response && error.response.status >= 500 && serviceId) {
      const breaker = circuitBreakerRegistry.getBreaker(serviceId, this.defaultCircuitBreakerOptions);
      // Just recording the failure, not awaiting since we're already handling the error
      breaker.getStats();
      
      console.warn(`Circuit breaker for ${serviceId} recorded a failure. Current state: ${breaker.getState()}`);
      
      // If the circuit is in HALF_OPEN state and this caused a failure, it will transition to OPEN
      if (breaker.getState() === CircuitState.OPEN) {
        console.error(`Circuit for ${serviceId} is now OPEN. Requests will be blocked temporarily.`);
      }
    }
    
    // For specific API errors that provide error details
    if (error.response && error.response.data) {
      if (typeof error.response.data === 'object' && error.response.data && 'error' in error.response.data) {
        return Promise.reject({
          status: error.response.status,
          ...(error.response.data as any)
        });
      }
      return Promise.reject({
        status: error.response.status,
        message: typeof error.response.data === 'string' 
          ? error.response.data 
          : JSON.stringify(error.response.data),
        details: error.response.data
      });
    }
    
    // For other errors
    return Promise.reject({
      message: error.message,
      originalError: error
    });
  }
  
  /**
   * Add listeners for online/offline events
   */
  public initializeNetworkListeners(): void {
    // Update online status when it changes
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.offlineMode = false;
      this.syncOfflineOperations();
      this.triggerOnlineMode();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.offlineMode = true;
      this.triggerOfflineMode();
    });
    
    // Check initial status
    this.isOnline = navigator.onLine;
  }
  
  /**
   * Queue an operation to be performed when back online
   */
  private queueOfflineOperation(operation: {
    method: string;
    url: string;
    data?: any;
    config?: AxiosRequestConfig;
  }): void {
    try {
      // Don't queue GET requests
      if (operation.method === 'GET') return;
      
      // Add to pending operations
      this.pendingOperations.push(operation);
      
      // Store in localStorage for persistence
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(
          'farmanesia_offline_operations',
          JSON.stringify(this.pendingOperations)
        );
      }
      
      // Register for background sync if available
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready.then(registration => {
          // Use registerSync if supported in the future
          if ('sync' in registration) {
            (registration as any).sync.register('farmanesia-offline-operations');
          }
        });
      }
    } catch (error) {
      console.error('Failed to queue offline operation:', error);
    }
  }
  
  /**
   * Sync all pending offline operations when back online
   */
  private async syncOfflineOperations(): Promise<void> {
    if (!this.isOnline || this.pendingOperations.length === 0) return;
    
    console.log(`Syncing ${this.pendingOperations.length} offline operations`);
    
    // Process each operation in order
    const operations = [...this.pendingOperations];
    this.pendingOperations = [];
    
    // Clear storage first to avoid duplicates if we fail
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem('farmanesia_offline_operations');
    }
    
    for (const operation of operations) {
      try {
        // Execute the operation
        switch (operation.method) {
          case 'POST':
            await axios.post(operation.url, operation.data, {
              ...operation.config,
              headers: {
                ...operation.config?.headers,
                'X-FARMANESIA-Offline-Sync': 'true'
              }
            });
            break;
            
          case 'PUT':
            await axios.put(operation.url, operation.data, {
              ...operation.config,
              headers: {
                ...operation.config?.headers,
                'X-FARMANESIA-Offline-Sync': 'true'
              }
            });
            break;
            
          case 'DELETE':
            await axios.delete(operation.url, {
              ...operation.config,
              headers: {
                ...operation.config?.headers,
                'X-FARMANESIA-Offline-Sync': 'true'
              }
            });
            break;
        }
        
        console.log(`Synced operation: ${operation.method} ${operation.url}`);
      } catch (error) {
        console.error(`Failed to sync operation: ${operation.method} ${operation.url}`, error);
        
        // Re-queue failed operations
        this.queueOfflineOperation(operation);
      }
    }
  }
  
  /**
   * Trigger offline mode UI indication
   */
  private triggerOfflineMode(): void {
    document.body.classList.add('offline-mode');
    
    // Dispatch custom event for components to react
    const event = new CustomEvent('farmanesia:offline');
    window.dispatchEvent(event);
    
    // Show notification
    this.showNetworkNotification('You are currently offline. Some features may be limited.', 'warning');
  }
  
  /**
   * Trigger online mode UI indication
   */
  private triggerOnlineMode(): void {
    document.body.classList.remove('offline-mode');
    
    // Dispatch custom event for components to react
    const event = new CustomEvent('farmanesia:online');
    window.dispatchEvent(event);
    
    // Show notification if we were offline before
    if (this.offlineMode) {
      this.showNetworkNotification('You are back online. Syncing data...', 'success');
    }
  }
  
  /**
   * Show network status notification
   */
  private showNetworkNotification(message: string, type: 'warning' | 'success'): void {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `farmanesia-notification ${type}`;
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.padding = '12px 20px';
    notification.style.borderRadius = '4px';
    notification.style.zIndex = '9999';
    notification.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    notification.style.transition = 'all 0.3s ease';
    
    // Set notification color based on type - using red-orange color scheme
    if (type === 'warning') {
      notification.style.backgroundColor = '#FEF2F2';
      notification.style.color = '#EF4444';
      notification.style.border = '1px solid #FEE2E2';
    } else {
      notification.style.backgroundColor = '#FFF7ED';
      notification.style.color = '#F97316';
      notification.style.border = '1px solid #FFEDD5';
    }
    
    notification.textContent = message;
    
    // Add close button
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.marginLeft = '10px';
    closeBtn.style.background = 'none';
    closeBtn.style.border = 'none';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.fontSize = '16px';
    closeBtn.onclick = () => document.body.removeChild(notification);
    
    notification.appendChild(closeBtn);
    
    // Add to body
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (document.body.contains(notification)) {
        notification.style.opacity = '0';
        setTimeout(() => {
          if (document.body.contains(notification)) {
            document.body.removeChild(notification);
          }
        }, 500);
      }
    }, 5000);
  }

  /**
   * Cache data to localStorage with expiry
   */
  public cacheData(endpoint: string, data: any, expiryMinutes: number = 30): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      
      const key = `farmanesia_cache_${endpoint}`;
      const expiry = Date.now() + (expiryMinutes * 60 * 1000);
      
      localStorage.setItem(key, JSON.stringify({ data, expiry }));
    } catch (error) {
      console.error('Error caching data:', error);
    }
  }
  
  /**
   * Get cached data from localStorage
   */
  private getCachedData(endpoint: string): any {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return null;
      }
      
      const key = `farmanesia_cache_${endpoint}`;
      const cachedItem = localStorage.getItem(key);
      
      if (!cachedItem) return null;
      
      const { data, expiry } = JSON.parse(cachedItem);
      
      // Check if expired
      if (expiry && expiry < Date.now()) {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.removeItem(key);
        }
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Error retrieving cached data:', error);
      return null;
    }
  }
  
  /**
   * Validate current token and return true if valid, false otherwise
   * @param {number} minimumTimeRemaining - Minimum time remaining in seconds for token to be considered valid
   * @returns {boolean} - True if token is valid and has sufficient time remaining
   */
  public validateToken(minimumTimeRemaining: number = 60): boolean {
    const diagnostics = this.getTokenDiagnostics();
    
    if (!diagnostics.isValid) {
      return false;
    }
    
    // Check if token has sufficient time remaining (convert to seconds)
    if (diagnostics.timeRemaining !== null) {
      const secondsRemaining = diagnostics.timeRemaining / 1000;
      return secondsRemaining > minimumTimeRemaining;
    }
    
    return false;
  }

  /**
   * Check if token needs refresh and execute refresh if necessary
   * @param {number} refreshThreshold - Time in seconds before expiry to trigger refresh
   * @returns {Promise<boolean>} - True if refresh was successful or not needed
   */
  public async checkAndRefreshToken(refreshThreshold: number = 300): Promise<boolean> {
    const diagnostics = this.getTokenDiagnostics();
    
    // No token or already invalid
    if (diagnostics.tokenState === 'none' || diagnostics.tokenState === 'invalid') {
      return false;
    }
    
    // Already expired
    if (diagnostics.tokenState === 'expired') {
      return false;
    }
    
    // Check if token needs refresh (time remaining less than threshold)
    if (diagnostics.timeRemaining !== null) {
      const secondsRemaining = diagnostics.timeRemaining / 1000;
      
      if (secondsRemaining < refreshThreshold) {
        // Avoid multiple simultaneous refresh attempts
        if (this.tokenRefreshInProgress) {
          return false;
        }
        
        try {
          this.tokenRefreshInProgress = true;
          return await this.refreshToken();
        } finally {
          this.tokenRefreshInProgress = false;
        }
      }
    }
    
    // Token is valid and doesn't need refresh
    return true;
  }
  
  /**
   * Refresh authentication token
   * @returns {Promise<boolean>} - True if successful, false otherwise
   */
  private async refreshToken(): Promise<boolean> {
    try {
      // Call refresh token endpoint
      const response = await axios.post(`${this.baseUrl}/auth/refresh-token`, {}, {
        headers: {
          // Use current token for refresh request
          Authorization: this.token ? `Bearer ${this.token}` : undefined
        }
      });
      
      if (response.data?.token) {
        // Update token with new one
        this.setToken(response.data.token);
        console.info('Auth token refreshed successfully');
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Failed to refresh authentication token:', error);
      return false;
    }
  }

  /**
   * Get detailed diagnostics about the current auth token
   */
  public getTokenDiagnostics(): TokenDiagnostics {
    if (!this.token) {
      return {
        isValid: false,
        expiresAt: null,
        timeRemaining: null,
        decoded: null,
        tokenState: 'none'
      };
    }
    
    try {
      // Decode token
      const decoded = jwtDecode(this.token);
      const now = Date.now();
      const expiresAt = this.tokenExpiresAt;
      const timeRemaining = expiresAt ? expiresAt - now : null;
      const isValid = expiresAt ? now < expiresAt : false;
      
      // Determine token state
      let tokenState: 'valid' | 'expired' | 'invalid' | 'none';
      
      if (!expiresAt) {
        tokenState = 'invalid';
      } else if (isValid) {
        tokenState = 'valid';
      } else {
        tokenState = 'expired';
      }
      
      return {
        isValid,
        expiresAt,
        timeRemaining,
        decoded,
        tokenState
      };
      
    } catch (error) {
      return {
        isValid: false,
        expiresAt: null,
        timeRemaining: null,
        decoded: null,
        tokenState: 'invalid'
      };
    }
  }
  
  /**
   * Log detailed token information for debugging
   */
  public logTokenInfo(): void {
    const diagnostics = this.getTokenDiagnostics();
    
    if (diagnostics.tokenState === 'none') {
      console.warn('Authentication token: Not set');
      return;
    }
    
    console.info(
      `Auth Token Status: ${diagnostics.tokenState}\n` +
      `- Expires at: ${diagnostics.expiresAt ? new Date(diagnostics.expiresAt).toLocaleString() : 'unknown'}\n` +
      `- Time remaining: ${diagnostics.timeRemaining ? Math.round(diagnostics.timeRemaining / 1000 / 60) + ' minutes' : 'expired'}\n` +
      `- Subject: ${diagnostics.decoded?.sub || 'unknown'}\n` +
      `- Token prefix: ${this.token ? this.token.substring(0, 15) + '...' : 'none'}`
    );
    
    // Only log full token details in development environment
    if (process.env.NODE_ENV === 'development' && diagnostics.decoded) {
      console.debug('Token decoded payload:', diagnostics.decoded);
    }
  }
  
  /**
   * Clear all cached data
   */
  public clearCache(): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('farmanesia_cache_')) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }
  
  /**
   * Gets global tenant configuration including theme settings
   */
  public async getTenantConfig() {
    try {
      const response = await this.get<any>('/tenant-info');
      
      // Cache the tenant config for offline use
      this.cacheData('/tenant-info', response, 60); // Cache for 1 hour
      
      return response;
    } catch (error) {
      // Try to get from cache if request fails
      const cachedConfig = this.getCachedData('/tenant-info');
      if (cachedConfig) {
        return cachedConfig;
      }
      
      // Fallback configuration with red-orange theme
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
