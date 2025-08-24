import fs from 'fs';
import path from 'path';
import { logger } from '../../lib/utils/logger';

/**
 * Endpoint Monitoring Service
 * 
 * Provides functionality to track API endpoint performance metrics
 * including response times, error rates, and usage statistics.
 */

// Define monitoring data structure
export interface EndpointMetric {
  endpoint: string;
  method: string;
  timestamp: string;
  responseTime: number; // in milliseconds
  statusCode: number;
  success: boolean;
  requestId: string;
}

export interface EndpointStatistics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  avgResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  p95ResponseTime: number; // 95th percentile
  errorRate: number;       // as a percentage
  lastUpdated: string;
}

export interface EndpointSummary {
  endpoint: string;
  metrics: EndpointStatistics;
  recentRequests: EndpointMetric[];
}

// Constants
const DATA_DIR = path.join(process.cwd(), 'data');
const MONITORING_FILE = path.join(DATA_DIR, 'endpoint-monitoring.json');
const MAX_METRICS_PER_ENDPOINT = 1000; // Limit to prevent unbounded growth
const MAX_RECENT_REQUESTS = 100;

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize monitoring file if it doesn't exist
if (!fs.existsSync(MONITORING_FILE)) {
  fs.writeFileSync(MONITORING_FILE, JSON.stringify({ endpoints: {} }), 'utf8');
}

/**
 * Load metrics from storage
 */
function loadMetrics(): { endpoints: Record<string, { metrics: EndpointMetric[], statistics: EndpointStatistics | null }> } {
  try {
    const data = fs.readFileSync(MONITORING_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    logger.error('Failed to load endpoint metrics', { error });
    return { endpoints: {} };
  }
}

/**
 * Save metrics to storage
 */
function saveMetrics(data: any): void {
  try {
    fs.writeFileSync(MONITORING_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    logger.error('Failed to save endpoint metrics', { error });
  }
}

/**
 * Calculate statistics for an endpoint
 */
function calculateStatistics(metrics: EndpointMetric[]): EndpointStatistics {
  if (metrics.length === 0) {
    return {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      avgResponseTime: 0,
      minResponseTime: 0,
      maxResponseTime: 0,
      p95ResponseTime: 0,
      errorRate: 0,
      lastUpdated: new Date().toISOString()
    };
  }

  const successfulRequests = metrics.filter(m => m.success).length;
  const responseTimes = metrics.map(m => m.responseTime);
  
  // Sort for percentile calculation
  responseTimes.sort((a, b) => a - b);
  
  // Calculate 95th percentile
  const p95Index = Math.ceil(responseTimes.length * 0.95) - 1;
  const p95ResponseTime = responseTimes[p95Index] || responseTimes[responseTimes.length - 1];

  return {
    totalRequests: metrics.length,
    successfulRequests,
    failedRequests: metrics.length - successfulRequests,
    avgResponseTime: responseTimes.reduce((sum, time) => sum + time, 0) / metrics.length,
    minResponseTime: Math.min(...responseTimes),
    maxResponseTime: Math.max(...responseTimes),
    p95ResponseTime,
    errorRate: ((metrics.length - successfulRequests) / metrics.length) * 100,
    lastUpdated: new Date().toISOString()
  };
}

/**
 * Record a new metric for an endpoint
 */
export async function recordEndpointMetric(metric: EndpointMetric): Promise<void> {
  try {
    const data = loadMetrics();
    const endpointKey = `${metric.method}:${metric.endpoint}`;
    
    // Initialize endpoint data if it doesn't exist
    if (!data.endpoints[endpointKey]) {
      data.endpoints[endpointKey] = {
        metrics: [],
        statistics: null
      };
    }
    
    // Add new metric
    data.endpoints[endpointKey].metrics.push(metric);
    
    // Limit the number of metrics stored
    if (data.endpoints[endpointKey].metrics.length > MAX_METRICS_PER_ENDPOINT) {
      data.endpoints[endpointKey].metrics = data.endpoints[endpointKey].metrics.slice(-MAX_METRICS_PER_ENDPOINT);
    }
    
    // Recalculate statistics
    data.endpoints[endpointKey].statistics = calculateStatistics(data.endpoints[endpointKey].metrics);
    
    // Save updated data
    saveMetrics(data);
  } catch (error) {
    logger.error('Failed to record endpoint metric', { error, metric });
  }
}

/**
 * Get statistics for all endpoints
 */
export async function getAllEndpointStatistics(): Promise<Record<string, EndpointStatistics>> {
  try {
    const data = loadMetrics();
    const result: Record<string, EndpointStatistics> = {};
    
    for (const [endpoint, endpointData] of Object.entries(data.endpoints)) {
      if (endpointData.statistics) {
        result[endpoint] = endpointData.statistics;
      }
    }
    
    return result;
  } catch (error) {
    logger.error('Failed to get all endpoint statistics', { error });
    return {};
  }
}

/**
 * Get detailed information for a specific endpoint
 */
export async function getEndpointDetails(method: string, endpoint: string): Promise<EndpointSummary | null> {
  try {
    const data = loadMetrics();
    const endpointKey = `${method}:${endpoint}`;
    
    if (!data.endpoints[endpointKey]) {
      return null;
    }
    
    const endpointData = data.endpoints[endpointKey];
    const recentRequests = endpointData.metrics.slice(-MAX_RECENT_REQUESTS);
    
    return {
      endpoint: endpointKey,
      metrics: endpointData.statistics || calculateStatistics(endpointData.metrics),
      recentRequests
    };
  } catch (error) {
    logger.error('Failed to get endpoint details', { error, method, endpoint });
    return null;
  }
}

/**
 * Reset all monitoring data
 */
export async function resetAllMonitoringData(): Promise<boolean> {
  try {
    saveMetrics({ endpoints: {} });
    return true;
  } catch (error) {
    logger.error('Failed to reset monitoring data', { error });
    return false;
  }
}

/**
 * Middleware to monitor endpoint performance
 */
export function createMonitoringMiddleware() {
  return async (req: any, res: any, next: () => void) => {
    const startTime = Date.now();
    const requestId = req.requestId || Math.random().toString(36).substring(2, 15);
    const endpoint = req.url?.split('?')[0] || 'unknown';
    const method = req.method || 'UNKNOWN';
    
    // Store the original end function
    const originalEnd = res.end;
    
    // Override the end function
    res.end = function(...args: any[]) {
      // Calculate response time
      const responseTime = Date.now() - startTime;
      
      // Record metric
      recordEndpointMetric({
        endpoint,
        method,
        timestamp: new Date().toISOString(),
        responseTime,
        statusCode: res.statusCode,
        success: res.statusCode < 400,
        requestId
      });
      
      // Call the original end function
      return originalEnd.apply(this, args);
    };
    
    // Continue with the request
    if (next) next();
  };
}
