/**
 * ApiServiceEnhancer
 * 
 * A service to enhance ApiService functionality with advanced caching,
 * performance optimizations, and monitoring capabilities
 */

import { ApiService } from './api-service';
import { enhancedCache, CacheConfig } from './enhanced-cache-service';
import { CircuitBreakerRegistry } from './circuit-breaker';

// Cache configuration by endpoint pattern
interface EndpointCacheConfig {
  pattern: RegExp;
  config: CacheConfig;
}

export class ApiServiceEnhancer {
  private static instance: ApiServiceEnhancer;
  private apiService: ApiService;
  private endpointConfigs: EndpointCacheConfig[] = [];
  private performanceMetrics: Map<string, number[]> = new Map();
  private metricsTrimThreshold = 100; // Max number of metrics to store per endpoint
  
  private constructor() {
    this.apiService = ApiService.getInstance();
    this.initializeCacheConfigs();
    
    // Set up periodic metrics reporting and cleanup
    setInterval(() => {
      this.cleanupOldMetrics();
      this.reportPerformanceMetrics();
    }, 5 * 60 * 1000); // Every 5 minutes
  }
  
  /**
   * Get singleton instance
   */
  public static getInstance(): ApiServiceEnhancer {
    if (!ApiServiceEnhancer.instance) {
      ApiServiceEnhancer.instance = new ApiServiceEnhancer();
    }
    return ApiServiceEnhancer.instance;
  }
  
  /**
   * Initialize cache configurations based on endpoint patterns
   */
  private initializeCacheConfigs() {
    // Set default config
    enhancedCache.setDefaultConfig({
      ttl: 5 * 60 * 1000, // 5 minutes
      namespace: 'api',
      staleWhileRevalidate: true,
      persistent: false
    });
    
    // Configure specific endpoint patterns with different cache settings
    this.endpointConfigs = [
      // Static reference data - long TTL, persistent
      {
        pattern: /\/(reference|lookup|constants)\//i,
        config: {
          ttl: 24 * 60 * 60 * 1000, // 24 hours
          namespace: 'reference',
          persistent: true,
          staleWhileRevalidate: true
        }
      },
      
      // User-specific data - short TTL, not persistent
      {
        pattern: /\/user\//i,
        config: {
          ttl: 60 * 1000, // 1 minute
          namespace: 'user',
          persistent: false
        }
      },
      
      // Finance data - medium TTL, can be stale while revalidating
      {
        pattern: /\/finance\//i,
        config: {
          ttl: 10 * 60 * 1000, // 10 minutes
          namespace: 'finance',
          refreshThreshold: 60 * 1000, // Refresh 1 minute before expiry
          staleWhileRevalidate: true
        }
      },
      
      // Inventory data - medium TTL, offline availability important
      {
        pattern: /\/inventory\//i,
        config: {
          ttl: 15 * 60 * 1000, // 15 minutes
          namespace: 'inventory',
          persistent: true,
          staleWhileRevalidate: true
        }
      },
      
      // Clinic data - shorter TTL to ensure freshness
      {
        pattern: /\/clinic\//i,
        config: {
          ttl: 5 * 60 * 1000, // 5 minutes
          namespace: 'clinic',
          staleWhileRevalidate: true
        }
      },
      
      // Analytics data - long TTL, persistent
      {
        pattern: /\/analytics\//i,
        config: {
          ttl: 30 * 60 * 1000, // 30 minutes
          namespace: 'analytics',
          persistent: true
        }
      }
    ];
  }
  
  /**
   * Get cache config for a specific endpoint
   */
  public getCacheConfigForEndpoint(endpoint: string): CacheConfig {
    for (const config of this.endpointConfigs) {
      if (config.pattern.test(endpoint)) {
        return config.config;
      }
    }
    return enhancedCache.getMetrics; // Default config
  }
  
  /**
   * Wrapped API GET method with enhanced caching
   */
  public async get<T>(endpoint: string, params: any = {}, headers: any = {}): Promise<T> {
    const cacheKey = { endpoint, params };
    const cacheConfig = this.getCacheConfigForEndpoint(endpoint);
    
    // Try to get from cache first
    const cacheResult = enhancedCache.get<T>(cacheKey, cacheConfig);
    
    // Measure performance
    const startTime = performance.now();
    
    // If valid cache hit, return it
    if (cacheResult.exists && !cacheResult.expired && cacheResult.data) {
      this.recordPerformanceMetric(endpoint, 0); // Zero time for cache hit
      return cacheResult.data;
    }
    
    // If stale data and staleWhileRevalidate enabled, start fetch in background
    if (cacheResult.exists && cacheResult.expired && cacheConfig.staleWhileRevalidate && cacheResult.data) {
      // Start fetching fresh data in background
      this.fetchAndCacheInBackground(endpoint, params, headers, cacheKey, cacheConfig);
      
      // Return stale data immediately
      this.recordPerformanceMetric(endpoint, 0); // Zero time for stale cache hit
      return cacheResult.data;
    }
    
    // Need to do a fresh fetch
    try {
      const response = await this.apiService.get<T>(endpoint, params, headers);
      
      // Record performance metric
      const endTime = performance.now();
      this.recordPerformanceMetric(endpoint, endTime - startTime);
      
      // Cache the result
      enhancedCache.set(cacheKey, response, cacheConfig);
      
      // Register refresh callback for this endpoint
      enhancedCache.registerRefreshCallback(
        cacheKey,
        cacheConfig.namespace || 'api',
        async () => this.apiService.get<T>(endpoint, params, headers)
      );
      
      return response;
    } catch (error) {
      // If error occurs and we have stale data, return it
      if (cacheResult.exists && cacheResult.data && cacheConfig.staleWhileRevalidate) {
        console.warn(`Error fetching fresh data for ${endpoint}, returning stale data`, error);
        return cacheResult.data;
      }
      
      // No stale data or staleWhileRevalidate not enabled, must throw
      throw error;
    }
  }
  
  /**
   * Fetch and cache data in background without blocking
   */
  private async fetchAndCacheInBackground<T>(
    endpoint: string,
    params: any,
    headers: any,
    cacheKey: any,
    cacheConfig: CacheConfig
  ): Promise<void> {
    try {
      const startTime = performance.now();
      const response = await this.apiService.get<T>(endpoint, params, headers);
      
      const endTime = performance.now();
      this.recordPerformanceMetric(endpoint, endTime - startTime);
      
      // Update cache with fresh data
      enhancedCache.set(cacheKey, response, cacheConfig);
    } catch (error) {
      console.warn(`Background fetch failed for ${endpoint}:`, error);
      // Don't throw as this is a background operation
    }
  }
  
  /**
   * Record performance metric for an endpoint
   */
  private recordPerformanceMetric(endpoint: string, duration: number): void {
    if (!this.performanceMetrics.has(endpoint)) {
      this.performanceMetrics.set(endpoint, []);
    }
    
    const metrics = this.performanceMetrics.get(endpoint)!;
    metrics.push(duration);
    
    // Trim metrics if they exceed threshold
    if (metrics.length > this.metricsTrimThreshold) {
      this.performanceMetrics.set(
        endpoint,
        metrics.slice(metrics.length - this.metricsTrimThreshold)
      );
    }
  }
  
  /**
   * Clean up old metrics
   */
  private cleanupOldMetrics(): void {
    this.performanceMetrics.forEach((metrics, endpoint) => {
      if (metrics.length > this.metricsTrimThreshold) {
        this.performanceMetrics.set(
          endpoint,
          metrics.slice(metrics.length - this.metricsTrimThreshold)
        );
      }
    });
  }
  
  /**
   * Report performance metrics
   */
  private reportPerformanceMetrics(): void {
    console.group('API Performance Metrics');
    
    this.performanceMetrics.forEach((metrics, endpoint) => {
      if (metrics.length === 0) return;
      
      const avgDuration = metrics.reduce((sum, duration) => sum + duration, 0) / metrics.length;
      const maxDuration = Math.max(...metrics);
      const minDuration = Math.min(...metrics);
      const p95 = this.calculatePercentile(metrics, 0.95);
      const cacheHits = metrics.filter(d => d === 0).length;
      const cacheHitRate = (cacheHits / metrics.length) * 100;
      
      console.log(
        `Endpoint: ${endpoint}, ` +
        `Avg: ${avgDuration.toFixed(2)}ms, ` +
        `Min: ${minDuration.toFixed(2)}ms, ` +
        `Max: ${maxDuration.toFixed(2)}ms, ` +
        `P95: ${p95.toFixed(2)}ms, ` +
        `Cache Hit Rate: ${cacheHitRate.toFixed(1)}%, ` +
        `Samples: ${metrics.length}`
      );
    });
    
    // Report circuit breaker status
    this.reportCircuitBreakerStatus();
    
    // Report cache metrics
    this.reportCacheMetrics();
    
    console.groupEnd();
  }
  
  /**
   * Report circuit breaker status
   */
  private reportCircuitBreakerStatus(): void {
    const registry = CircuitBreakerRegistry.getInstance();
    const breakerIds = registry.getAllCircuitBreakerIds();
    
    console.group('Circuit Breaker Status');
    
    breakerIds.forEach(id => {
      const breaker = registry.getCircuitBreaker(id);
      const stats = breaker.getStats();
      
      console.log(
        `Service: ${id}, ` +
        `State: ${breaker.getState()}, ` +
        `Failures: ${stats.consecutiveFailures}/${stats.totalFailures}, ` +
        `Successes: ${stats.consecutiveSuccesses}/${stats.totalSuccesses}, ` +
        `Last Failure: ${stats.lastFailureTime ? new Date(stats.lastFailureTime).toLocaleTimeString() : 'N/A'}`
      );
    });
    
    console.groupEnd();
  }
  
  /**
   * Report cache metrics
   */
  private reportCacheMetrics(): void {
    const metrics = enhancedCache.getMetrics();
    const hitRate = metrics.hits / (metrics.hits + metrics.misses) * 100 || 0;
    
    console.group('Cache Metrics');
    console.log(
      `Size: ${metrics.size} items, ` +
      `Hit Rate: ${hitRate.toFixed(1)}%, ` +
      `Hits: ${metrics.hits}, ` +
      `Misses: ${metrics.misses}, ` +
      `Invalidations: ${metrics.invalidations}, ` +
      `Background Refreshes: ${metrics.backgroundRefreshes}`
    );
    console.groupEnd();
  }
  
  /**
   * Calculate percentile value from array
   */
  private calculatePercentile(values: number[], percentile: number): number {
    if (values.length === 0) return 0;
    
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil(percentile * sorted.length) - 1;
    return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
  }
  
  /**
   * Invalidate cache for an endpoint or pattern
   */
  public invalidateCache(pattern: string | RegExp): void {
    const regex = typeof pattern === 'string' 
      ? new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      : pattern;
      
    // Find all relevant namespaces for this pattern
    const relevantNamespaces = new Set<string>();
    
    this.endpointConfigs.forEach(config => {
      if (regex.toString() === config.pattern.toString() || 
          regex.test(config.pattern.toString())) {
        relevantNamespaces.add(config.config.namespace || 'api');
      }
    });
    
    // Clear each relevant namespace
    relevantNamespaces.forEach(namespace => {
      enhancedCache.clearNamespace(namespace);
      console.log(`Cleared cache namespace: ${namespace}`);
    });
    
    // If no specific namespaces matched, try to clear keys matching the pattern
    if (relevantNamespaces.size === 0) {
      const allNamespaces = enhancedCache.getNamespaces();
      allNamespaces.forEach(namespace => {
        const keys = enhancedCache.getNamespaceKeys(namespace);
        let cleared = false;
        
        keys.forEach(key => {
          if (regex.test(key)) {
            enhancedCache.delete({ endpoint: key }, namespace);
            cleared = true;
          }
        });
        
        if (cleared) {
          console.log(`Cleared matching keys in namespace: ${namespace}`);
        }
      });
    }
  }
  
  /**
   * Reset circuit breakers for a specific service or all services
   */
  public resetCircuitBreakers(serviceId?: string): void {
    const registry = CircuitBreakerRegistry.getInstance();
    
    if (serviceId) {
      const breaker = registry.getCircuitBreaker(serviceId);
      breaker.reset();
      console.log(`Reset circuit breaker for service: ${serviceId}`);
    } else {
      const breakerIds = registry.getAllCircuitBreakerIds();
      breakerIds.forEach(id => {
        const breaker = registry.getCircuitBreaker(id);
        breaker.reset();
      });
      console.log(`Reset all circuit breakers (${breakerIds.length} total)`);
    }
  }
  
  /**
   * Get performance stats for endpoints
   */
  public getPerformanceStats(): Record<string, any> {
    const stats: Record<string, any> = {};
    
    this.performanceMetrics.forEach((metrics, endpoint) => {
      if (metrics.length === 0) return;
      
      const avgDuration = metrics.reduce((sum, duration) => sum + duration, 0) / metrics.length;
      const maxDuration = Math.max(...metrics);
      const minDuration = Math.min(...metrics);
      const p95 = this.calculatePercentile(metrics, 0.95);
      const cacheHits = metrics.filter(d => d === 0).length;
      const cacheHitRate = (cacheHits / metrics.length) * 100;
      
      stats[endpoint] = {
        averageResponseTime: avgDuration,
        minResponseTime: minDuration,
        maxResponseTime: maxDuration,
        p95ResponseTime: p95,
        cacheHitRate,
        sampleCount: metrics.length,
        lastAccessed: new Date().toISOString()
      };
    });
    
    return stats;
  }
  
  /**
   * Prewarm cache for specified endpoints
   */
  public async prewarmCache(endpoints: Array<{url: string, params?: any}>): Promise<void> {
    console.log(`Prewarming cache for ${endpoints.length} endpoints...`);
    
    const promises = endpoints.map(async ({ url, params }) => {
      try {
        await this.get(url, params);
        return { url, success: true };
      } catch (error) {
        console.error(`Failed to prewarm cache for ${url}:`, error);
        return { url, success: false, error };
      }
    });
    
    const results = await Promise.allSettled(promises);
    const successful = results.filter(r => r.status === 'fulfilled' && (r.value as any).success).length;
    
    console.log(`Cache prewarm completed: ${successful}/${endpoints.length} successful`);
  }
}

// Export singleton instance
export const apiEnhancer = ApiServiceEnhancer.getInstance();
