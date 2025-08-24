import { promises as fs } from 'fs';
import path from 'path';
import { logger } from '../../lib/utils/logger';

// Logger for tracking performance

// File paths for persistent storage
const DATA_DIR = path.join(process.cwd(), 'data', 'performance');
const STATS_FILE = path.join(DATA_DIR, 'performance-stats.json');
const LOGS_FILE = path.join(DATA_DIR, 'performance-logs.json');

// Types for performance tracking
interface PerformanceStats {
  prisma: {
    operations: number;
    errors: number;
    avgTime: number;
    maxTime: number;
    totalTime: number; // Used for calculating average
  };
  sequelize: {
    operations: number;
    errors: number;
    avgTime: number;
    maxTime: number;
    totalTime: number; // Used for calculating average
  };
}

interface PerformanceLog {
  timestamp: string;
  prismaTime: number;
  sequelizeTime: number;
  prismaErrors: number;
  sequelizeErrors: number;
}

interface RequestLog {
  timestamp: string;
  orm: string;
  operation: string;
  executionTime: number;
  success: boolean;
}

// Default values for stats
const DEFAULT_STATS: PerformanceStats = {
  prisma: { operations: 0, errors: 0, avgTime: 0, maxTime: 0, totalTime: 0 },
  sequelize: { operations: 0, errors: 0, avgTime: 0, maxTime: 0, totalTime: 0 },
};

/**
 * Ensures data directory exists
 */
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    logger.error('Failed to create data directory', { error });
  }
}

/**
 * Loads performance statistics from file
 */
export async function getPerformanceStats(): Promise<PerformanceStats> {
  try {
    await ensureDataDir();
    
    try {
      const data = await fs.readFile(STATS_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      // If file doesn't exist or is invalid, return default stats
      return DEFAULT_STATS;
    }
  } catch (error) {
    logger.error('Error loading performance stats', { error });
    return DEFAULT_STATS;
  }
}

/**
 * Saves performance statistics to file
 */
async function savePerformanceStats(stats: PerformanceStats) {
  try {
    await ensureDataDir();
    await fs.writeFile(STATS_FILE, JSON.stringify(stats, null, 2), 'utf8');
  } catch (error) {
    logger.error('Failed to save performance stats', { error });
  }
}

/**
 * Gets performance logs for the specified number of hours
 */
export async function getPerformanceLogs(hours: number = 24): Promise<{
  logs: PerformanceLog[];
  recentRequests: RequestLog[];
}> {
  try {
    await ensureDataDir();
    
    try {
      const data = await fs.readFile(LOGS_FILE, 'utf8');
      const allLogs = JSON.parse(data);
      
      // Get logs from the specified time range
      const cutoffTime = new Date();
      cutoffTime.setHours(cutoffTime.getHours() - hours);
      
      const filteredLogs = allLogs.logs.filter((log: PerformanceLog & { date?: string }) => {
        const logDate = new Date(log.date || log.timestamp);
        return logDate >= cutoffTime;
      });
      
      // Get most recent requests
      const recentRequests = (allLogs.requests || []).slice(0, 20);
      
      return {
        logs: filteredLogs,
        recentRequests,
      };
    } catch (error) {
      // If file doesn't exist or is invalid, return empty data
      return { logs: [], recentRequests: [] };
    }
  } catch (error) {
    logger.error('Error loading performance logs', { error });
    return { logs: [], recentRequests: [] };
  }
}

/**
 * Logs performance data for an operation
 */
export async function logPerformance(data: {
  orm: 'prisma' | 'sequelize';
  operation: string;
  executionTime: number;
  success: boolean;
}) {
  try {
    // Load current stats
    const stats = await getPerformanceStats();
    
    // Update statistics for the specified ORM
    if (data.orm === 'prisma' || data.orm === 'sequelize') {
      stats[data.orm].operations++;
      stats[data.orm].totalTime += data.executionTime;
      stats[data.orm].avgTime = stats[data.orm].totalTime / stats[data.orm].operations;
      
      if (data.executionTime > stats[data.orm].maxTime) {
        stats[data.orm].maxTime = data.executionTime;
      }
      
      if (!data.success) {
        stats[data.orm].errors++;
      }
    }
    
    // Save updated stats
    await savePerformanceStats(stats);
    
    // Load current logs
    const { logs, recentRequests } = await getPerformanceLogs();
    
    // Group logs by hour
    const now = new Date();
    const hourKey = now.toISOString().substring(0, 13); // YYYY-MM-DDTHH format
    
    // Find existing log entry for this hour or create new one
    let hourLog = logs.find((log: PerformanceLog & { date?: string }) => {
      return log.timestamp === hourKey || (log.date && log.date.startsWith(hourKey));
    });
    
    if (!hourLog) {
      hourLog = {
        timestamp: hourKey,
        prismaTime: 0,
        sequelizeTime: 0,
        prismaErrors: 0,
        sequelizeErrors: 0,
      };
      logs.push(hourLog);
    }
    
    // Update the hourly log with this operation
    if (data.orm === 'prisma') {
      hourLog.prismaTime = (hourLog.prismaTime * 10 + data.executionTime) / 11; // Weighted average
      if (!data.success) hourLog.prismaErrors++;
    } else if (data.orm === 'sequelize') {
      hourLog.sequelizeTime = (hourLog.sequelizeTime * 10 + data.executionTime) / 11; // Weighted average
      if (!data.success) hourLog.sequelizeErrors++;
    }
    
    // Add to recent requests
    const requestLog: RequestLog = {
      timestamp: new Date().toLocaleString('id-ID'),
      orm: data.orm,
      operation: data.operation,
      executionTime: data.executionTime,
      success: data.success,
    };
    
    recentRequests.unshift(requestLog); // Add to beginning of array
    
    // Keep only the most recent requests
    const MAX_RECENT_REQUESTS = 100;
    while (recentRequests.length > MAX_RECENT_REQUESTS) {
      recentRequests.pop(); // Remove oldest
    }
    
    // Save updated logs
    await ensureDataDir();
    await fs.writeFile(
      LOGS_FILE, 
      JSON.stringify({ logs, requests: recentRequests }, null, 2), 
      'utf8'
    );
  } catch (error) {
    logger.error('Error logging performance data', { error });
  }
}

/**
 * Reset all performance statistics
 */
export async function resetPerformanceStats() {
  try {
    await ensureDataDir();
    
    // Reset stats
    await savePerformanceStats(DEFAULT_STATS);
    
    // Reset logs but keep structure
    await fs.writeFile(
      LOGS_FILE,
      JSON.stringify({ logs: [], requests: [] }, null, 2),
      'utf8'
    );
    
    logger.info('Performance statistics have been reset');
    return true;
  } catch (error) {
    logger.error('Failed to reset performance stats', { error });
    throw error;
  }
}
