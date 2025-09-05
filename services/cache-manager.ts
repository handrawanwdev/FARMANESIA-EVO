/**
 * Cache Manager Service
 * Provides consistent caching mechanisms for API responses
 * Supports offline mode and performance optimization
 */
export class CacheManager {
  private static instance: CacheManager;
  private cachePrefix: string = 'farmanesia_cache_';
  private defaultExpiry: number = 30 * 60 * 1000; // 30 minutes in milliseconds
  
  // Cache configuration for different endpoints
  private cacheConfig: Record<string, {
    expiryMinutes: number;
    criticalData: boolean; // Whether data is critical and should be kept even beyond expiry
  }> = {
    '/api/tenant-info': { expiryMinutes: 60, criticalData: true },
    '/api/inventory/products': { expiryMinutes: 15, criticalData: true },
    '/api/finance/summary': { expiryMinutes: 30, criticalData: true },
    '/api/customers': { expiryMinutes: 30, criticalData: true },
    '/api/pos/stock': { expiryMinutes: 5, criticalData: true },
    '/api/purchasing/suppliers': { expiryMinutes: 60, criticalData: false },
    '/api/scheduler/shifts': { expiryMinutes: 15, criticalData: false },
    '/api/approvals': { expiryMinutes: 10, criticalData: false },
  };

  private constructor() {
    // Initialize and clean expired cache on startup
    this.cleanExpiredCache();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  /**
   * Set cached data with expiry
   */
  public set(key: string, data: any, expiryMinutes: number = 30, params?: any, criticalData: boolean = false): void {
    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      
      const expiry = Date.now() + (expiryMinutes * 60 * 1000);
      
      // Format key with params if provided
      const cacheKey = this.formatCacheKey(key, params);
      
      const cacheItem = {
        data,
        expiry,
        criticalData,
        params
      };
      
      // Store in localStorage
      localStorage.setItem(this.cachePrefix + cacheKey, JSON.stringify(cacheItem));
    } catch (error) {
      console.error('Error caching data:', error);
    }
  }

  /**
   * Get cached data if still valid
   */
  public get(key: string, params?: any): { data: any; expired: boolean; exists: boolean } {
    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined' || !window.localStorage) {
        return { data: null, expired: false, exists: false };
      }
      
      // Format key with params if provided
      const cacheKey = this.formatCacheKey(key, params);
      
      // Get from localStorage
      const cachedItem = localStorage.getItem(this.cachePrefix + cacheKey);
      
      if (!cachedItem) {
        return { data: null, expired: false, exists: false };
      }
      
      // Parse cached item
      const { data, expiry, criticalData } = JSON.parse(cachedItem);
      
      // Check if expired
      const isExpired = expiry < Date.now();
      
      // Return data if not expired
      if (!isExpired) {
        return { data, expired: isExpired, exists: true };
      }
      
      // For critical data, return it even if expired with expired flag
      if (criticalData) {
        return { data, expired: true, exists: true };
      }
      
      // Remove expired non-critical cache
      if (!criticalData) {
        localStorage.removeItem(this.cachePrefix + cacheKey);
      }
      
      return { data: null, expired: true, exists: false };
    } catch (error) {
      console.error('Error retrieving cache:', error);
      return { data: null, expired: false, exists: false };
    }
  }

  /**
   * Clean all expired cache items
   */
  public cleanExpiredCache(): void {
    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      
      // Get all cache keys
      const keys = Object.keys(localStorage).filter(key => key.startsWith(this.cachePrefix));
      
      // Check each key for expiry
      keys.forEach(key => {
        try {
          const cachedItem = localStorage.getItem(key);
          
          if (cachedItem) {
            const { expiry, criticalData } = JSON.parse(cachedItem);
            
            // Remove expired non-critical items
            if (expiry < Date.now() && !criticalData) {
              localStorage.removeItem(key);
            }
          }
        } catch (e) {
          // If item is invalid JSON, remove it
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error cleaning cache:', error);
    }
  }

  /**
   * Clear all cache for a specific endpoint
   */
  public clear(key?: string): void {
    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      
      if (key) {
        // Clear specific cache by prefix
        const targetPrefix = this.cachePrefix + key;
        
        Object.keys(localStorage).forEach(storeKey => {
          if (storeKey.startsWith(targetPrefix)) {
            localStorage.removeItem(storeKey);
          }
        });
      } else {
        // Clear all cache with our prefix
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith(this.cachePrefix)) {
            localStorage.removeItem(key);
          }
        });
      }
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  /**
   * Format cache key with params
   */
  private formatCacheKey(key: string, params?: Record<string, any>): string {
    if (!params) return key;
    
    // Sort params to ensure consistent keys regardless of param order
    const sortedParams = Object.keys(params).sort().reduce((acc, curr) => {
      acc[curr] = params[curr];
      return acc;
    }, {} as Record<string, any>);
    
    // Create MD5-like hash of params to use as key suffix
    const paramsString = JSON.stringify(sortedParams);
    let hash = 0;
    for (let i = 0; i < paramsString.length; i++) {
      const char = paramsString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    
    return `${key}_${hash}`;
  }
}
