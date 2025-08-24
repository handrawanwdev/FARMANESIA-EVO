/**
 * Type definitions for Performance Tracker Service
 * This module provides utilities for tracking and comparing performance 
 * between Prisma and Sequelize ORMs.
 */

export interface PerformanceStats {
  prisma: {
    operations: number;
    errors: number;
    avgTime: number;
    maxTime: number;
    totalTime: number;
  };
  sequelize: {
    operations: number;
    errors: number;
    avgTime: number;
    maxTime: number;
    totalTime: number;
  };
}

export interface PerformanceLog {
  timestamp: string;
  prismaTime: number;
  sequelizeTime: number;
  prismaErrors: number;
  sequelizeErrors: number;
  endpoint?: string;
  operation?: string;
}

export interface RequestLog {
  timestamp: string;
  orm: string;
  operation: string;
  executionTime: number;
  success: boolean;
}

/**
 * Retrieves current performance statistics for both ORMs
 */
export function getPerformanceStats(): Promise<PerformanceStats>;

/**
 * Gets performance logs for the specified number of hours
 * @param hours - Number of hours to retrieve logs for (default: 24)
 */
export function getPerformanceLogs(hours?: number): Promise<{
  logs: PerformanceLog[];
  recentRequests: RequestLog[];
}>;

/**
 * Logs performance data for an operation
 */
export function logPerformance(data: {
  orm: 'prisma' | 'sequelize';
  operation: string;
  executionTime: number;
  success: boolean;
}): Promise<void>;

/**
 * Reset all performance statistics
 */
export function resetPerformanceStats(): Promise<boolean>;
