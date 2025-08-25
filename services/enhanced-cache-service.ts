/**
 * Enhanced Caching Service for FARMANESIA-EVO
 * Provides a comprehensive caching layer for API responses with
 * configurable TTL, cache invalidation strategies, and memory management
 */

import { CacheManager } from './cache-manager';

export interface CacheConfig {
  ttl: number; // Time to live in milliseconds
  maxSize?: number; // Maximum number of items in cache
  namespace?: string; // Cache namespace for grouping related items
  refreshThreshold?: number; // Time in ms before expiry to trigger background refresh
  persistent?: boolean; // Whether to persist cache to localStorage
  cacheBurstKey?: string; // Key for forcing cache invalidation (e.g. version)
  staleWhileRevalidate?: boolean; // Whether to return stale data while fetching fresh
}

export type CacheKey = string | { endpoint: string; params?: Record<string, any> };

export interface CacheEntry<T> {
  data: T;
  createdAt: number;
  expiresAt: number;
  namespace: string;
  cacheBurstVersion?: string;
  lastAccessed?: number;
  accessCount?: number;
}

export interface CacheMetrics {
  hits: number;
  misses: number;
  size: number;
  oldestEntry: number | null;
  newestEntry: number | null;
  invalidations: number;
  backgroundRefreshes: number;
  persistentSaves: number;
}

/**
 * Default cache configuration
 */
const DEFAULT_CONFIG: CacheConfig = {
  ttl: 5 * 60 * 1000, // 5 minutes
  maxSize: 1000,
  namespace: 'farmanesia-api',
  refreshThreshold: 30 * 1000, // 30 seconds
  persistent: false,
  staleWhileRevalidate: true
};

/**
 * Enhanced cache service with advanced features
 */
export class EnhancedCacheService {
  private static instance: EnhancedCacheService;
  private cacheManager: CacheManager;
  private cache: Map<string, CacheEntry<any>> = new Map();
  private defaultConfig: CacheConfig;
  private refreshCallbacks: Map<string, () => Promise<any>> = new Map();
  private namespaces: Set<string> = new Set();
  private metrics: CacheMetrics = {
    hits: 0,
    misses: 0,
    size: 0,
    oldestEntry: null,
    newestEntry: null,
    invalidations: 0,
    backgroundRefreshes: 0,
    persistentSaves: 0
  };

  private constructor() {
    this.cacheManager = CacheManager.getInstance();
    this.defaultConfig = { ...DEFAULT_CONFIG };
    
    // Set up periodic cleanup
    setInterval(() => this.cleanupExpiredEntries(), 60 * 1000); // Every minute
    
    // Load persistent cache on startup
    this.loadPersistentCache();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): EnhancedCacheService {
    if (!EnhancedCacheService.instance) {
      EnhancedCacheService.instance = new EnhancedCacheService();
    }
    return EnhancedCacheService.instance;
  }

  /**
   * Generate a consistent cache key
   */
  private generateKey(key: CacheKey, namespace: string): string {
    if (typeof key === 'string') {
      return `${namespace}:${key}`;
    }
    
    const paramsString = key.params 
      ? `:${JSON.stringify(key.params)}`
      : '';
      
    return `${namespace}:${key.endpoint}${paramsString}`;
  }

  /**
   * Set cache entry
   */
  public set<T>(
    key: CacheKey, 
    data: T, 
    configOverride?: Partial<CacheConfig>
  ): void {
    const config = { ...this.defaultConfig, ...configOverride };
    const cacheKey = this.generateKey(key, config.namespace || this.defaultConfig.namespace!);
    const now = Date.now();
    
    const entry: CacheEntry<T> = {
      data,
      createdAt: now,
      expiresAt: now + config.ttl,
      namespace: config.namespace || this.defaultConfig.namespace!,
      cacheBurstVersion: config.cacheBurstKey,
      lastAccessed: now,
      accessCount: 1
    };
    
    this.cache.set(cacheKey, entry);
    this.namespaces.add(entry.namespace);
    this.metrics.size = this.cache.size;
    
    // If the cache exceeds max size, remove least recently used items
    if (config.maxSize && this.cache.size > config.maxSize) {
      this.evictLeastRecentlyUsed();
    }
    
    // Persist to localStorage if configured
    if (config.persistent) {
      this.persistCacheEntry(cacheKey, entry);
    }
    
    // Update newest entry timestamp
    this.metrics.newestEntry = now;
    if (this.metrics.oldestEntry === null) {
      this.metrics.oldestEntry = now;
    }
  }

  /**
   * Get cache entry with optional stale-while-revalidate behavior
   */
  public get<T>(
    key: CacheKey, 
    configOverride?: Partial<CacheConfig>
  ): { data: T | null, expired: boolean, exists: boolean } {
    const config = { ...this.defaultConfig, ...configOverride };
    const cacheKey = this.generateKey(key, config.namespace || this.defaultConfig.namespace!);
    const entry = this.cache.get(cacheKey) as CacheEntry<T> | undefined;
    const now = Date.now();
    
    if (!entry) {
      this.metrics.misses++;
      return { data: null, expired: true, exists: false };
    }
    
    // Check if cache burst key has changed
    const cacheInvalidated = config.cacheBurstKey && 
      entry.cacheBurstVersion && 
      entry.cacheBurstVersion !== config.cacheBurstKey;
      
    if (cacheInvalidated) {
      this.metrics.invalidations++;
      this.cache.delete(cacheKey);
      return { data: null, expired: true, exists: false };
    }
    
    // Update access metrics
    entry.lastAccessed = now;
    entry.accessCount = (entry.accessCount || 0) + 1;
    
    const isExpired = now > entry.expiresAt;
    this.metrics.hits++;
    
    // If close to expiry, trigger background refresh
    if (config.refreshThreshold && 
        !isExpired && 
        (entry.expiresAt - now) < config.refreshThreshold) {
      const refreshCallback = this.refreshCallbacks.get(cacheKey);
      if (refreshCallback) {
        this.triggerBackgroundRefresh(cacheKey, refreshCallback);
      }
    }
    
    // Return data even if expired when staleWhileRevalidate is enabled
    if (isExpired && !config.staleWhileRevalidate) {
      return { data: null, expired: true, exists: true };
    }
    
    return { 
      data: entry.data, 
      expired: isExpired, 
      exists: true 
    };
  }

  /**
   * Register a callback for background refresh of data
   */
  public registerRefreshCallback(
    key: CacheKey, 
    namespace: string, 
    callback: () => Promise<any>
  ): void {
    const cacheKey = this.generateKey(key, namespace);
    this.refreshCallbacks.set(cacheKey, callback);
  }

  /**
   * Trigger background refresh of cache data
   */
  private async triggerBackgroundRefresh(
    cacheKey: string, 
    callback: () => Promise<any>
  ): Promise<void> {
    try {
      this.metrics.backgroundRefreshes++;
      const data = await callback();
      
      // Get the existing entry to preserve metadata
      const existingEntry = this.cache.get(cacheKey);
      if (existingEntry) {
        const now = Date.now();
        const namespace = existingEntry.namespace;
        const ttl = existingEntry.expiresAt - existingEntry.createdAt;
        
        // Update entry with fresh data but keep track of metrics
        const updatedEntry: CacheEntry<any> = {
          ...existingEntry,
          data,
          createdAt: now,
          expiresAt: now + ttl,
          lastAccessed: now,
        };
        
        this.cache.set(cacheKey, updatedEntry);
        
        // Persist if the original was persistent
        const config = { ...this.defaultConfig, namespace };
        if (config.persistent) {
          this.persistCacheEntry(cacheKey, updatedEntry);
        }
      }
    } catch (error) {
      console.warn(`Background cache refresh failed for ${cacheKey}:`, error);
    }
  }

  /**
   * Check if a key exists in cache
   */
  public has(key: CacheKey, namespace: string = this.defaultConfig.namespace!): boolean {
    const cacheKey = this.generateKey(key, namespace);
    return this.cache.has(cacheKey);
  }

  /**
   * Delete a specific cache entry
   */
  public delete(key: CacheKey, namespace: string = this.defaultConfig.namespace!): boolean {
    const cacheKey = this.generateKey(key, namespace);
    this.refreshCallbacks.delete(cacheKey);
    
    // Also remove from persistent storage
    try {
      localStorage.removeItem(`cache:${cacheKey}`);
    } catch (e) {
      // Ignore localStorage errors
    }
    
    const result = this.cache.delete(cacheKey);
    this.metrics.size = this.cache.size;
    return result;
  }

  /**
   * Clear all cache entries in a namespace
   */
  public clearNamespace(namespace: string = this.defaultConfig.namespace!): void {
    const keysToDelete: string[] = [];
    
    this.cache.forEach((entry, key) => {
      if (entry.namespace === namespace) {
        keysToDelete.push(key);
      }
    });
    
    keysToDelete.forEach(key => {
      this.cache.delete(key);
      this.refreshCallbacks.delete(key);
      
      // Remove from persistent storage
      try {
        localStorage.removeItem(`cache:${key}`);
      } catch (e) {
        // Ignore localStorage errors
      }
    });
    
    this.metrics.size = this.cache.size;
    this.metrics.invalidations += keysToDelete.length;
  }

  /**
   * Clear all cache entries
   */
  public clear(): void {
    this.cache.clear();
    this.refreshCallbacks.clear();
    this.metrics.size = 0;
    this.metrics.invalidations++;
    
    // Clear persistent cache
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('cache:')) {
          localStorage.removeItem(key);
        }
      });
    } catch (e) {
      // Ignore localStorage errors
    }
  }

  /**
   * Remove expired entries from cache
   */
  private cleanupExpiredEntries(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];
    
    this.cache.forEach((entry, key) => {
      if (entry.expiresAt < now) {
        keysToDelete.push(key);
      }
    });
    
    keysToDelete.forEach(key => {
      this.cache.delete(key);
      
      // Also remove from localStorage if persisted
      try {
        localStorage.removeItem(`cache:${key}`);
      } catch (e) {
        // Ignore localStorage errors
      }
    });
    
    this.metrics.size = this.cache.size;
  }

  /**
   * Remove least recently used entries when cache size limit is reached
   */
  private evictLeastRecentlyUsed(): void {
    if (this.cache.size <= 0) return;
    
    let oldestKey: string | null = null;
    let oldestAccessed = Date.now();
    
    this.cache.forEach((entry, key) => {
      if (entry.lastAccessed && entry.lastAccessed < oldestAccessed) {
        oldestAccessed = entry.lastAccessed;
        oldestKey = key;
      }
    });
    
    if (oldestKey) {
      this.cache.delete(oldestKey);
      this.refreshCallbacks.delete(oldestKey);
      this.metrics.size = this.cache.size;
      
      // Also remove from localStorage if persisted
      try {
        localStorage.removeItem(`cache:${oldestKey}`);
      } catch (e) {
        // Ignore localStorage errors
      }
    }
  }

  /**
   * Persist cache entry to localStorage
   */
  private persistCacheEntry(key: string, entry: CacheEntry<any>): void {
    try {
      localStorage.setItem(`cache:${key}`, JSON.stringify(entry));
      this.metrics.persistentSaves++;
    } catch (e) {
      console.warn('Failed to persist cache item to localStorage:', e);
      
      // If storage is full, clear some space
      if (e instanceof DOMException && 
          (e.name === 'QuotaExceededError' || 
           e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
        this.clearOldestPersistentEntries();
      }
    }
  }

  /**
   * Clear oldest persistent entries to free up localStorage space
   */
  private clearOldestPersistentEntries(): void {
    try {
      const keys = Object.keys(localStorage)
        .filter(key => key.startsWith('cache:'))
        .slice(0, 20); // Remove oldest 20 entries
        
      keys.forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (e) {
      console.error('Failed to clear localStorage items:', e);
    }
  }

  /**
   * Load persistent cache from localStorage
   */
  private loadPersistentCache(): void {
    try {
      const keys = Object.keys(localStorage)
        .filter(key => key.startsWith('cache:'));
        
      keys.forEach(storageKey => {
        try {
          const key = storageKey.replace('cache:', '');
          const jsonValue = localStorage.getItem(storageKey);
          
          if (jsonValue) {
            const entry: CacheEntry<any> = JSON.parse(jsonValue);
            
            // Only load if not expired
            if (entry.expiresAt > Date.now()) {
              this.cache.set(key, entry);
              this.namespaces.add(entry.namespace);
            } else {
              // Clean up expired entries
              localStorage.removeItem(storageKey);
            }
          }
        } catch (parseError) {
          console.warn('Failed to parse cache entry:', parseError);
        }
      });
      
      this.metrics.size = this.cache.size;
      
      // Update oldest/newest entry metrics
      let oldestTime = Date.now();
      let newestTime = 0;
      
      this.cache.forEach(entry => {
        if (entry.createdAt < oldestTime) {
          oldestTime = entry.createdAt;
        }
        if (entry.createdAt > newestTime) {
          newestTime = entry.createdAt;
        }
      });
      
      if (this.cache.size > 0) {
        this.metrics.oldestEntry = oldestTime;
        this.metrics.newestEntry = newestTime;
      }
    } catch (e) {
      console.error('Failed to load persistent cache:', e);
    }
  }

  /**
   * Get cache metrics
   */
  public getMetrics(): CacheMetrics {
    return { ...this.metrics };
  }

  /**
   * Configure default cache settings
   */
  public setDefaultConfig(config: Partial<CacheConfig>): void {
    this.defaultConfig = {
      ...this.defaultConfig,
      ...config
    };
  }

  /**
   * Get all cache keys for a namespace
   */
  public getNamespaceKeys(namespace: string = this.defaultConfig.namespace!): string[] {
    const keys: string[] = [];
    
    this.cache.forEach((entry, key) => {
      if (entry.namespace === namespace) {
        keys.push(key);
      }
    });
    
    return keys;
  }

  /**
   * Get all available cache namespaces
   */
  public getNamespaces(): string[] {
    return Array.from(this.namespaces);
  }
}

// Export singleton instance
export const enhancedCache = EnhancedCacheService.getInstance();
