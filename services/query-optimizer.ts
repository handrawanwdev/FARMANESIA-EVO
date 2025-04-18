import { DatabaseService } from './database-service';

/**
 * Query Optimizer for FARMANESIA-EVO System
 * 
 * This service provides optimized database query patterns and caching
 * strategies to improve performance across all API endpoints.
 */
export class QueryOptimizer {
  private db: DatabaseService;
  private queryCache: Map<string, { data: any; timestamp: number }>;
  private cacheTTL: number; // Time to live in milliseconds
  private queryMetrics: Map<string, { count: number; totalTime: number; avgTime: number }>;
  private slowQueryThreshold: number; // Time in milliseconds to consider a query slow

  constructor(db: DatabaseService) {
    this.db = db;
    this.queryCache = new Map();
    this.cacheTTL = 60 * 1000; // 1 minute default TTL
    this.queryMetrics = new Map();
    this.slowQueryThreshold = 200; // 200ms threshold for slow queries
  }

  /**
   * Configure the query optimizer settings
   */
  configure(options: { 
    cacheTTL?: number; 
    slowQueryThreshold?: number;
  }) {
    if (options.cacheTTL) this.cacheTTL = options.cacheTTL;
    if (options.slowQueryThreshold) this.slowQueryThreshold = options.slowQueryThreshold;
  }

  /**
   * Generate a cache key from query parameters
   */
  private generateCacheKey(table: string, queryParams: any): string {
    const params = JSON.stringify(queryParams);
    return `${table}:${params}`;
  }

  /**
   * Check if a cached query result is still valid
   */
  private isCacheValid(cacheEntry: { timestamp: number }): boolean {
    const now = Date.now();
    return (now - cacheEntry.timestamp) < this.cacheTTL;
  }

  /**
   * Execute an optimized select query with caching
   */
  async query<T>(
    table: string, 
    queryBuilder: (q: any) => any, 
    options: { 
      useCache?: boolean; 
      cacheTTL?: number;
      forceRefresh?: boolean;
    } = {}
  ): Promise<T[]> {
    const { useCache = true, cacheTTL, forceRefresh = false } = options;
    
    // Create a query fingerprint for caching
    const queryParams = queryBuilder.toString();
    const cacheKey = this.generateCacheKey(table, queryParams);
    
    // Start performance measurement
    const startTime = performance.now();
    
    // Check cache if enabled
    if (useCache && !forceRefresh) {
      const cachedResult = this.queryCache.get(cacheKey);
      if (cachedResult && this.isCacheValid(cachedResult)) {
        const endTime = performance.now();
        this.recordQueryMetrics(cacheKey, endTime - startTime, true);
        return cachedResult.data as T[];
      }
    }
    
    try {
      // Execute the query
      const result = await this.db.query<T>(table, queryBuilder);
      
      // Cache the result if caching is enabled
      if (useCache) {
        this.queryCache.set(cacheKey, {
          data: result,
          timestamp: Date.now()
        });
      }
      
      // Record performance metrics
      const endTime = performance.now();
      this.recordQueryMetrics(cacheKey, endTime - startTime);
      
      return result;
    } catch (error) {
      console.error(`Query error for ${table}:`, error);
      throw error;
    }
  }

  /**
   * Get a record by ID with caching
   */
  async getById<T>(
    table: string, 
    id: string | number, 
    options: { 
      useCache?: boolean; 
      cacheTTL?: number;
      forceRefresh?: boolean;
    } = {}
  ): Promise<T | null> {
    const { useCache = true, forceRefresh = false } = options;
    
    // Create a cache key for this getById operation
    const cacheKey = this.generateCacheKey(table, { id });
    
    // Start performance measurement
    const startTime = performance.now();
    
    // Check cache if enabled
    if (useCache && !forceRefresh) {
      const cachedResult = this.queryCache.get(cacheKey);
      if (cachedResult && this.isCacheValid(cachedResult)) {
        const endTime = performance.now();
        this.recordQueryMetrics(cacheKey, endTime - startTime, true);
        return cachedResult.data as T;
      }
    }
    
    try {
      // Get the record
      const result = await this.db.getById<T>(table, id);
      
      // Cache the result if caching is enabled
      if (useCache && result) {
        this.queryCache.set(cacheKey, {
          data: result,
          timestamp: Date.now()
        });
      }
      
      // Record performance metrics
      const endTime = performance.now();
      this.recordQueryMetrics(cacheKey, endTime - startTime);
      
      return result;
    } catch (error) {
      console.error(`GetById error for ${table}:`, error);
      throw error;
    }
  }

  /**
   * Insert a record and update related caches
   */
  async insert<T>(table: string, data: any): Promise<T> {
    try {
      const result = await this.db.insert<T>(table, data);
      
      // Invalidate all cache entries for this table
      this.invalidateTableCache(table);
      
      return result;
    } catch (error) {
      console.error(`Insert error for ${table}:`, error);
      throw error;
    }
  }

  /**
   * Update a record and invalidate related caches
   */
  async update<T>(table: string, id: string | number, data: any): Promise<boolean> {
    try {
      const result = await this.db.update<T>(table, id, data);
      
      // Invalidate specific cache entries
      this.invalidateRecordCache(table, id);
      
      return result;
    } catch (error) {
      console.error(`Update error for ${table}:`, error);
      throw error;
    }
  }

  /**
   * Delete a record and invalidate related caches
   */
  async delete(table: string, criteria: any): Promise<boolean> {
    try {
      const result = await this.db.delete(table, criteria);
      
      // Invalidate all cache entries for this table
      this.invalidateTableCache(table);
      
      return result;
    } catch (error) {
      console.error(`Delete error for ${table}:`, error);
      throw error;
    }
  }

  /**
   * Execute a transaction with built-in retries and performance tracking
   */
  async transaction<T>(callback: (trx: any) => Promise<T>, options: { 
    retries?: number;
    retryDelay?: number;
  } = {}): Promise<{ data: T | null; error: Error | null }> {
    const { retries = 3, retryDelay = 100 } = options;
    let attempts = 0;
    let lastError: Error | null = null;
    
    // Start performance measurement
    const startTime = performance.now();
    
    while (attempts < retries) {
      try {
        // Execute the transaction
        const result = await this.db.transaction(callback);
        
        // Record performance metrics
        const endTime = performance.now();
        this.recordQueryMetrics('transaction', endTime - startTime);
        
        return { data: result, error: null };
      } catch (error: any) {
        lastError = error;
        console.error(`Transaction attempt ${attempts + 1} failed:`, error);
        
        // Retry only for specific errors that might be transient
        if (this.isTransientError(error)) {
          attempts++;
          
          if (attempts < retries) {
            // Wait before retrying
            await new Promise(resolve => setTimeout(resolve, retryDelay * attempts));
            continue;
          }
        } else {
          // Non-transient error, don't retry
          break;
        }
      }
    }
    
    // All retries failed or non-retryable error
    const endTime = performance.now();
    this.recordQueryMetrics('transaction-failed', endTime - startTime);
    
    return { data: null, error: lastError };
  }

  /**
   * Check if an error is transient and should be retried
   */
  private isTransientError(error: Error): boolean {
    // Define patterns for transient errors
    const transientErrorPatterns = [
      'connection',
      'timeout',
      'deadlock',
      'lock',
      'too many connections',
      'rate limit',
      'server is busy',
      'operation timed out',
      'temporarily unavailable'
    ];
    
    const errorMsg = error.message.toLowerCase();
    return transientErrorPatterns.some(pattern => errorMsg.includes(pattern));
  }

  /**
   * Invalidate all cache entries for a specific table
   */
  invalidateTableCache(table: string): void {
    const keysToRemove: string[] = [];
    
    // Find all cache keys for this table
    this.queryCache.forEach((_, key) => {
      if (key.startsWith(`${table}:`)) {
        keysToRemove.push(key);
      }
    });
    
    // Remove found keys
    keysToRemove.forEach(key => {
      this.queryCache.delete(key);
    });
  }

  /**
   * Invalidate cache entries for a specific record
   */
  invalidateRecordCache(table: string, id: string | number): void {
    // Invalidate direct record access
    const recordKey = this.generateCacheKey(table, { id });
    this.queryCache.delete(recordKey);
    
    // Also invalidate the whole table since queries might include this record
    this.invalidateTableCache(table);
  }

  /**
   * Record metrics for query performance
   */
  private recordQueryMetrics(queryKey: string, duration: number, fromCache: boolean = false): void {
    const metrics = this.queryMetrics.get(queryKey) || { count: 0, totalTime: 0, avgTime: 0 };
    
    // Update metrics
    metrics.count += 1;
    metrics.totalTime += duration;
    metrics.avgTime = metrics.totalTime / metrics.count;
    
    this.queryMetrics.set(queryKey, metrics);
    
    // Log slow queries
    if (!fromCache && duration > this.slowQueryThreshold) {
      console.warn(`Slow query detected for ${queryKey}: ${duration.toFixed(2)}ms`);
    }
  }

  /**
   * Get performance metrics for queries
   */
  getQueryMetrics() {
    const metrics: Record<string, any> = {};
    
    this.queryMetrics.forEach((value, key) => {
      metrics[key] = {
        count: value.count,
        avgTime: value.avgTime.toFixed(2),
        totalTime: value.totalTime.toFixed(2),
        isSlow: value.avgTime > this.slowQueryThreshold
      };
    });
    
    return metrics;
  }

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.queryCache.clear();
  }

  /**
   * Get recommendations for query optimization
   */
  getOptimizationRecommendations(): any[] {
    const recommendations: any[] = [];
    
    // Identify slow queries
    this.queryMetrics.forEach((metrics, queryKey) => {
      if (metrics.avgTime > this.slowQueryThreshold) {
        recommendations.push({
          type: 'slow_query',
          queryKey,
          averageTime: metrics.avgTime.toFixed(2),
          executionCount: metrics.count,
          recommendation: 'Consider adding database indexes or refactoring this query.'
        });
      }
      
      // Identify frequently executed queries that might benefit from caching
      if (metrics.count > 10 && !queryKey.includes('transaction')) {
        recommendations.push({
          type: 'frequent_query',
          queryKey,
          executionCount: metrics.count,
          recommendation: 'This query is executed frequently. Consider increasing cache TTL or implementing more aggressive caching.'
        });
      }
    });
    
    return recommendations;
  }
}
