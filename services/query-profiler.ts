/**
 * Query Profiler Service for FARMANESIA-EVO
 * 
 * This service monitors, analyzes, and optimizes database queries for the
 * multi-tenant pharmacy management system while maintaining proper isolation.
 * 
 * Features:
 * - Query performance tracking and analysis
 * - Automatic indexing recommendations
 * - Caching suggestions based on access patterns
 * - Multi-tenant query isolation verification
 * - Performance reporting with red-orange styled UI components
 */

import { performance } from 'perf_hooks';
import { createClient } from '@supabase/supabase-js';

// Define the query profile structure
interface QueryProfile {
  id: string;
  query: string;
  params: any[];
  executionTime: number;
  recordCount: number;
  timestamp: Date;
  tenantId: string;
  module: string;
  endpoint: string;
  slow: boolean;
}

// Define thresholds for query performance classification
const PERFORMANCE_THRESHOLDS = {
  SLOW: 200, // ms
  VERY_SLOW: 500, // ms
  CRITICAL: 1000 // ms
};

// Define color codes for query performance visualization - using red-orange scheme
const PERFORMANCE_COLORS = {
  GOOD: '#84cc16', // Green not in red-orange scheme but used for "good" status
  MEDIUM: '#f97316', // Orange from the user's red-orange scheme
  SLOW: '#fb923c', // Light orange from the user's red-orange scheme
  VERY_SLOW: '#ef4444', // Red from the user's red-orange scheme
  CRITICAL: '#b91c1c' // Dark red from the user's red-orange scheme
};

export class QueryProfiler {
  private profiles: QueryProfile[] = [];
  private indexSuggestions: Map<string, number> = new Map();
  private queryFrequency: Map<string, number> = new Map();
  private slowQueries: QueryProfile[] = [];
  private enabled: boolean = true;
  private supabaseClient: any;
  private maxProfiles: number = 100;
  private tenantMap: Map<string, Set<string>> = new Map(); // Maps table names to tenant IDs that accessed them

  constructor(
    private supabaseUrl: string,
    private supabaseKey: string,
    options: {
      enabled?: boolean;
      maxProfiles?: number;
    } = {}
  ) {
    this.enabled = options.enabled !== undefined ? options.enabled : true;
    this.maxProfiles = options.maxProfiles || 100;
    
    // Initialize Supabase client
    this.supabaseClient = createClient(this.supabaseUrl, this.supabaseKey);
  }

  /**
   * Profiles a database query
   */
  async profileQuery(query: string, params: any[] = [], options: {
    tenantId: string;
    module: string;
    endpoint: string;
  }): Promise<any> {
    if (!this.enabled) {
      // If profiling is disabled, execute the query directly
      return this.executeQuery(query, params);
    }

    const startTime = performance.now();
    let result;
    try {
      result = await this.executeQuery(query, params);
      const endTime = performance.now();
      const executionTime = endTime - startTime;
      
      // Extract table names from the query
      const tableNames = this.extractTableNames(query);
      
      // Record tenant access to tables
      tableNames.forEach(table => {
        if (!this.tenantMap.has(table)) {
          this.tenantMap.set(table, new Set());
        }
        this.tenantMap.get(table)?.add(options.tenantId);
      });
      
      // Create a query profile
      const profile: QueryProfile = {
        id: this.generateId(),
        query,
        params,
        executionTime,
        recordCount: Array.isArray(result) ? result.length : 1,
        timestamp: new Date(),
        tenantId: options.tenantId,
        module: options.module,
        endpoint: options.endpoint,
        slow: executionTime > PERFORMANCE_THRESHOLDS.SLOW
      };
      
      // Add profile to the list
      this.profiles.unshift(profile);
      
      // Keep only the most recent profiles
      if (this.profiles.length > this.maxProfiles) {
        this.profiles.pop();
      }
      
      // Update query frequency
      const queryHash = this.hashQuery(query);
      this.queryFrequency.set(
        queryHash,
        (this.queryFrequency.get(queryHash) || 0) + 1
      );
      
      // Check if the query is slow
      if (profile.slow) {
        this.slowQueries.push(profile);
        
        // Analyze for index suggestions
        const missingIndices = this.analyzeMissingIndices(query);
        missingIndices.forEach(index => {
          this.indexSuggestions.set(
            index,
            (this.indexSuggestions.get(index) || 0) + 1
          );
        });
      }
      
      return result;
    } catch (error) {
      const endTime = performance.now();
      console.error('Query error:', error);
      throw error;
    }
  }

  /**
   * Execute a query on the database
   */
  private async executeQuery(query: string, params: any[] = []): Promise<any> {
    if (query.trim().toLowerCase().startsWith('select')) {
      const { data, error } = await this.supabaseClient.rpc('execute_raw_query', {
        query_text: query,
        query_params: params
      });
      
      if (error) throw error;
      return data;
    } else {
      const { data, error } = await this.supabaseClient.rpc('execute_mutation', {
        query_text: query,
        query_params: params
      });
      
      if (error) throw error;
      return data;
    }
  }

  /**
   * Get query performance report
   */
  getPerformanceReport(): any {
    const totalQueries = this.profiles.length;
    const slowQueriesCount = this.slowQueries.length;
    const slowPercentage = totalQueries ? (slowQueriesCount / totalQueries) * 100 : 0;
    
    // Calculate average execution time
    const averageExecutionTime = this.profiles.length
      ? this.profiles.reduce((sum, profile) => sum + profile.executionTime, 0) / this.profiles.length
      : 0;
    
    // Get top slow queries
    const topSlowQueries = [...this.slowQueries]
      .sort((a, b) => b.executionTime - a.executionTime)
      .slice(0, 5)
      .map(query => ({
        query: this.truncateQuery(query.query),
        executionTime: query.executionTime,
        module: query.module,
        endpoint: query.endpoint,
        timestamp: query.timestamp,
        color: this.getPerformanceColor(query.executionTime)
      }));
    
    // Get index suggestions
    const indexSuggestionsList = [...this.indexSuggestions.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([index, count]) => ({
        index,
        count,
        impact: count > 10 ? 'High' : count > 5 ? 'Medium' : 'Low',
        color: count > 10 ? PERFORMANCE_COLORS.VERY_SLOW : count > 5 ? PERFORMANCE_COLORS.SLOW : PERFORMANCE_COLORS.MEDIUM
      }));
    
    // Get query frequency
    const frequentQueries = [...this.queryFrequency.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([queryHash, count]) => ({
        query: this.truncateQuery(this.getQueryFromHash(queryHash)),
        count,
        cacheSuggested: count > 20
      }));
    
    // Get tenant isolation information
    const isolationIssues = this.checkTenantIsolation();
    
    return {
      summary: {
        totalQueries,
        slowQueriesCount,
        slowPercentage,
        averageExecutionTime,
        performance: this.getOverallPerformanceRating(),
        performanceColor: this.getOverallPerformanceColor(),
        timestamp: new Date()
      },
      topSlowQueries,
      indexSuggestions: indexSuggestionsList,
      frequentQueries,
      isolationIssues,
      colors: PERFORMANCE_COLORS
    };
  }

  /**
   * Check tenant isolation
   */
  private checkTenantIsolation(): any[] {
    const issues: any[] = [];
    
    // Check if any tables are accessed by multiple tenants
    this.tenantMap.forEach((tenantSet, table) => {
      if (tenantSet.size > 1 && !table.includes('_public')) {
        issues.push({
          table,
          tenantCount: tenantSet.size,
          tenants: Array.from(tenantSet),
          severity: 'High',
          suggestion: `Verify tenant filtering for ${table}`,
          color: PERFORMANCE_COLORS.VERY_SLOW
        });
      }
    });
    
    return issues;
  }

  /**
   * Get overall performance rating
   */
  private getOverallPerformanceRating(): string {
    const slowPercentage = this.profiles.length
      ? (this.slowQueries.length / this.profiles.length) * 100
      : 0;
    
    if (slowPercentage > 20) return 'Poor';
    if (slowPercentage > 10) return 'Fair';
    if (slowPercentage > 5) return 'Good';
    return 'Excellent';
  }

  /**
   * Get overall performance color
   */
  private getOverallPerformanceColor(): string {
    const rating = this.getOverallPerformanceRating();
    
    switch (rating) {
      case 'Poor': return PERFORMANCE_COLORS.VERY_SLOW;
      case 'Fair': return PERFORMANCE_COLORS.SLOW;
      case 'Good': return PERFORMANCE_COLORS.MEDIUM;
      case 'Excellent': return PERFORMANCE_COLORS.GOOD;
      default: return PERFORMANCE_COLORS.MEDIUM;
    }
  }

  /**
   * Get color for query performance
   */
  private getPerformanceColor(executionTime: number): string {
    if (executionTime >= PERFORMANCE_THRESHOLDS.CRITICAL) return PERFORMANCE_COLORS.CRITICAL;
    if (executionTime >= PERFORMANCE_THRESHOLDS.VERY_SLOW) return PERFORMANCE_COLORS.VERY_SLOW;
    if (executionTime >= PERFORMANCE_THRESHOLDS.SLOW) return PERFORMANCE_COLORS.SLOW;
    return PERFORMANCE_COLORS.GOOD;
  }

  /**
   * Extract table names from a SQL query
   */
  private extractTableNames(query: string): string[] {
    const tables: Set<string> = new Set();
    const fromMatch = query.match(/FROM\s+([^\s,;()]+)/gi);
    const joinMatch = query.match(/JOIN\s+([^\s,;()]+)/gi);
    const updateMatch = query.match(/UPDATE\s+([^\s,;()]+)/gi);
    const insertMatch = query.match(/INSERT\s+INTO\s+([^\s,;()]+)/gi);
    const deleteMatch = query.match(/DELETE\s+FROM\s+([^\s,;()]+)/gi);
    
    if (fromMatch) {
      fromMatch.forEach(match => {
        const table = match.replace(/FROM\s+/i, '').trim();
        tables.add(table);
      });
    }
    
    if (joinMatch) {
      joinMatch.forEach(match => {
        const table = match.replace(/JOIN\s+/i, '').trim();
        tables.add(table);
      });
    }
    
    if (updateMatch) {
      updateMatch.forEach(match => {
        const table = match.replace(/UPDATE\s+/i, '').trim();
        tables.add(table);
      });
    }
    
    if (insertMatch) {
      insertMatch.forEach(match => {
        const table = match.replace(/INSERT\s+INTO\s+/i, '').trim();
        tables.add(table);
      });
    }
    
    if (deleteMatch) {
      deleteMatch.forEach(match => {
        const table = match.replace(/DELETE\s+FROM\s+/i, '').trim();
        tables.add(table);
      });
    }
    
    return Array.from(tables);
  }

  /**
   * Analyze for missing indices
   */
  private analyzeMissingIndices(query: string): string[] {
    const indices: string[] = [];
    const whereMatch = query.match(/WHERE\s+([^;()]+)/i);
    
    if (whereMatch && whereMatch[1]) {
      const whereClause = whereMatch[1];
      const conditions = whereClause.split(/AND|OR/i);
      
      conditions.forEach(condition => {
        const columnMatch = condition.match(/([a-zA-Z0-9_]+)\s*[=><]/);
        if (columnMatch && columnMatch[1]) {
          const column = columnMatch[1].trim();
          const table = this.extractTableNames(query)[0];
          
          if (table && column) {
            indices.push(`${table}.${column}`);
          }
        }
      });
    }
    
    return indices;
  }

  /**
   * Generate a unique ID
   */
  private generateId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  /**
   * Create a hash for a query
   */
  private hashQuery(query: string): string {
    // Simplified hash function for queries
    // Remove whitespaces, lowercase, and return first 100 chars
    return query.replace(/\s+/g, ' ').toLowerCase().trim().substring(0, 100);
  }

  /**
   * Get original query from hash
   */
  private getQueryFromHash(hash: string): string {
    // Find the profile that matches this hash
    for (const profile of this.profiles) {
      if (this.hashQuery(profile.query) === hash) {
        return profile.query;
      }
    }
    return hash; // Return the hash if no matching query is found
  }

  /**
   * Truncate a query for display
   */
  private truncateQuery(query: string, maxLength: number = 100): string {
    return query.length > maxLength
      ? query.substring(0, maxLength) + '...'
      : query;
  }

  /**
   * Clear all profiles
   */
  clearProfiles(): void {
    this.profiles = [];
    this.slowQueries = [];
  }

  /**
   * Enable or disable the profiler
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Generate optimization recommendations
   */
  getOptimizationRecommendations(): any[] {
    const recommendations: any[] = [];
    
    // Index recommendations
    if (this.indexSuggestions.size > 0) {
      const indexRecommendations = [...this.indexSuggestions.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([index, count]) => ({
          type: 'index',
          target: index,
          reason: `Used in ${count} slow queries`,
          query: `CREATE INDEX idx_${index.replace('.', '_')} ON ${index.split('.')[0]} (${index.split('.')[1]});`,
          impact: count > 10 ? 'High' : count > 5 ? 'Medium' : 'Low',
          color: count > 10 ? PERFORMANCE_COLORS.VERY_SLOW : count > 5 ? PERFORMANCE_COLORS.SLOW : PERFORMANCE_COLORS.MEDIUM
        }));
      
      recommendations.push(...indexRecommendations);
    }
    
    // Caching recommendations
    if (this.queryFrequency.size > 0) {
      const cachingRecommendations = [...this.queryFrequency.entries()]
        .sort((a, b) => b[1] - a[1])
        .filter(([_, count]) => count > 20)
        .slice(0, 3)
        .map(([queryHash, count]) => ({
          type: 'cache',
          target: this.truncateQuery(this.getQueryFromHash(queryHash)),
          reason: `Called ${count} times`,
          implementation: 'Implement Redis caching for this query',
          impact: count > 50 ? 'High' : count > 30 ? 'Medium' : 'Low',
          color: count > 50 ? PERFORMANCE_COLORS.VERY_SLOW : count > 30 ? PERFORMANCE_COLORS.SLOW : PERFORMANCE_COLORS.MEDIUM
        }));
      
      recommendations.push(...cachingRecommendations);
    }
    
    // Tenant isolation recommendations
    const isolationIssues = this.checkTenantIsolation();
    if (isolationIssues.length > 0) {
      const isolationRecommendations = isolationIssues.map(issue => ({
        type: 'isolation',
        target: issue.table,
        reason: `Accessed by ${issue.tenantCount} tenants`,
        implementation: `Add tenant_id filter to all queries on ${issue.table}`,
        impact: 'Critical',
        color: PERFORMANCE_COLORS.CRITICAL
      }));
      
      recommendations.push(...isolationRecommendations);
    }
    
    // Page size recommendations
    const largeResultQueries = this.profiles
      .filter(profile => profile.recordCount > 100)
      .slice(0, 3)
      .map(profile => ({
        type: 'pagination',
        target: this.truncateQuery(profile.query),
        reason: `Returned ${profile.recordCount} records`,
        implementation: 'Implement cursor-based pagination for this query',
        impact: profile.recordCount > 500 ? 'High' : profile.recordCount > 200 ? 'Medium' : 'Low',
        color: profile.recordCount > 500 ? PERFORMANCE_COLORS.VERY_SLOW : profile.recordCount > 200 ? PERFORMANCE_COLORS.SLOW : PERFORMANCE_COLORS.MEDIUM
      }));
    
    recommendations.push(...largeResultQueries);
    
    return recommendations;
  }

  /**
   * Get profiled queries by tenant
   */
  getQueriesByTenant(tenantId: string): QueryProfile[] {
    return this.profiles.filter(profile => profile.tenantId === tenantId);
  }

  /**
   * Get profiled queries by module
   */
  getQueriesByModule(module: string): QueryProfile[] {
    return this.profiles.filter(profile => profile.module === module);
  }

  /**
   * Get the most resource-intensive endpoints
   */
  getResourceIntensiveEndpoints(): any[] {
    const endpointMap = new Map<string, {
      count: number;
      totalTime: number;
      averageTime: number;
      module: string;
    }>();
    
    // Group queries by endpoint
    this.profiles.forEach(profile => {
      const key = `${profile.module}:${profile.endpoint}`;
      
      if (!endpointMap.has(key)) {
        endpointMap.set(key, {
          count: 0,
          totalTime: 0,
          averageTime: 0,
          module: profile.module
        });
      }
      
      const endpointData = endpointMap.get(key)!;
      endpointData.count++;
      endpointData.totalTime += profile.executionTime;
      endpointData.averageTime = endpointData.totalTime / endpointData.count;
    });
    
    // Convert to array and sort by average time
    return [...endpointMap.entries()]
      .map(([key, data]) => ({
        endpoint: key.split(':')[1],
        module: data.module,
        queryCount: data.count,
        averageTime: data.averageTime,
        totalTime: data.totalTime,
        color: this.getPerformanceColor(data.averageTime)
      }))
      .sort((a, b) => b.averageTime - a.averageTime)
      .slice(0, 10);
  }
}
