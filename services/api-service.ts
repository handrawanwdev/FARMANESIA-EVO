import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { CacheManager } from './cache-manager';

/**
 * Central API Service
 * Provides unified access to all API endpoints with consistent error handling
 * Maintains the red-orange color scheme for status indicators
 */
export class ApiService {
  private static instance: ApiService;
  private baseUrl: string;
  private token: string | null;
  private retryCount: number;
  private maxRetries: number;
  private cacheManager: CacheManager;
  private isOnline: boolean = true;
  private offlineMode: boolean = false;
  private pendingOperations: Array<{
    method: string;
    url: string;
    data?: any;
    config?: AxiosRequestConfig;
  }> = [];

  private constructor() {
    this.baseUrl = '/api';
    this.token = null;
    this.retryCount = 0;
    this.maxRetries = 3;
    this.cacheManager = CacheManager.getInstance();
    this.isOnline = navigator.onLine;
    
    // Load any pending offline operations from localStorage
    try {
      const pendingOps = localStorage.getItem('farmanesia_offline_operations');
      if (pendingOps) {
        this.pendingOperations = JSON.parse(pendingOps);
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
  public setToken(token: string): void {
    this.token = token;
  }
  
  /**
   * Clear auth token
   */
  public clearToken(): void {
    this.token = null;
  }
  
  /**
   * Generic GET request with caching
   */
  public async get<T>(endpoint: string, params?: Record<string, any>, config?: AxiosRequestConfig): Promise<T> {
    try {
      // Check cache first
      const { data, expired, exists } = this.cacheManager.getCache<T>(endpoint, params);
      
      // If we have valid cached data and we're not forcing a refresh, return it
      if (exists && !expired && !config?.headers?.['X-Farmanesia-Force-Refresh']) {
        return data;
      }
      
      // If we're offline but have expired data, use it as fallback
      if (!this.isOnline && exists) {
        console.warn(`Using expired cache for ${endpoint} while offline`);
        return data;
      }
      
      // Make the API request
      const response = await axios.get<T>(`${this.baseUrl}${endpoint}`, {
        ...config,
        params
      });
      
      // Update cache with fresh data
      this.cacheManager.setCache(endpoint, response.data, params);
      
      return response.data;
    } catch (error) {
      // If network error and we have cached data (even if expired), use it
      if (axios.isAxiosError(error) && !error.response) {
        const { data, exists } = this.cacheManager.getCache<T>(endpoint, params, true);
        if (exists) {
          console.warn(`Using cached data for ${endpoint} due to network error`);
          return data;
        }
      }
      
      throw this.processError(error);
    }
  }
  
  /**
   * Generic POST request with offline support
   */
  public async post<T>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await axios.post<T>(`${this.baseUrl}${endpoint}`, data, config);
      
      // Invalidate cache for this endpoint as the data has changed
      this.cacheManager.clearCache(endpoint);
      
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
  private processError(error: any): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      
      if (axiosError.response) {
        const status = axiosError.response.status;
        const data = axiosError.response.data as any;
        
        // Standardize error message
        const message = data?.message || axiosError.message || 'Unknown API error';
        
        // Create custom error with status code and message
        const customError = new Error(message) as any;
        customError.status = status;
        customError.data = data;
        
        return customError;
      }
    }
    
    // If not an Axios error or no response, return original
    return error;
  }
  
  /**
   * Handle API errors with retry logic, caching, and offline support
   */
  private async handleApiError(error: AxiosError): Promise<any> {
    // Network errors might be due to offline status
    if (!error.response && error.request) {
      // Check if we have cached data
      const endpoint = error.config.url.replace(this.baseUrl, '');
      const cachedData = this.getCachedData(endpoint);
      
      if (cachedData) {
        // Return cached data with flag indicating it's from cache
        return Promise.resolve({
          data: cachedData,
          fromCache: true
        });
      }
      
      // If no cached data and we haven't exceeded max retries
      if (this.retryCount < this.maxRetries) {
        this.retryCount++;
        
        // Retry after a delay (exponential backoff)
        const delay = Math.pow(2, this.retryCount) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        // Retry the request
        return axios(error.config);
      }
    }
    
    // For 401 Unauthorized, clear token and redirect to login
    if (error.response && error.response.status === 401) {
      this.clearToken();
      window.location.href = '/login';
    }
    
    // For 403 Forbidden, show access denied
    if (error.response && error.response.status === 403) {
      console.error('Access denied:', error.config.url);
    }
    
    this.retryCount = 0;
    return Promise.reject(error);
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
      localStorage.setItem(
        'farmanesia_offline_operations',
        JSON.stringify(this.pendingOperations)
      );
      
      // Register for background sync if available
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready.then(registration => {
          registration.sync.register('farmanesia-offline-operations');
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
    localStorage.removeItem('farmanesia_offline_operations');
    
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
      const key = `farmanesia_cache_${endpoint}`;
      const expiry = Date.now() + (expiryMinutes * 60 * 1000);
      
      localStorage.setItem(key, JSON.stringify({ data, expiry }));
    } catch (error) {
      console.error('Error caching data:', error);
    }
  }
  
  /**
   * Clear all cached data
   */
  public clearCache(): void {
    try {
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
