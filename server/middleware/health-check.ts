import { Request, Response, NextFunction } from 'express';
import { Sequelize } from 'sequelize';
import { getLogger } from '../utils/logger';

const logger = getLogger('HealthCheck');

/**
 * Health check response interface
 */
interface HealthStatus {
  status: 'ok' | 'error';
  timestamp: string;
  components: {
    database: {
      status: 'ok' | 'error';
      responseTime?: number;
      error?: string;
    };
    redis?: {
      status: 'ok' | 'error';
      responseTime?: number;
      error?: string;
    };
    [key: string]: {
      status: 'ok' | 'error';
      responseTime?: number;
      error?: string;
    };
  };
  version: string;
  uptime: number;
}

/**
 * Health check middleware factory
 * @param sequelize Sequelize instance
 * @param redisClient Optional Redis client
 * @returns Express middleware function
 */
export function createHealthCheck(
  sequelize: Sequelize,
  redisClient?: any
) {
  // Cache health check results for 5 seconds to prevent hammering the database
  let cachedResult: { timestamp: number; status: HealthStatus } | null = null;
  const CACHE_TTL = 5000; // 5 seconds
  const startTime = Date.now();
  const version = process.env.npm_package_version || '1.0.0';

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // If not a health check endpoint, continue
      if (req.path !== '/health' && req.path !== '/api/health') {
        return next();
      }

      // Check if we have a cached result that's still valid
      const now = Date.now();
      if (cachedResult && now - cachedResult.timestamp < CACHE_TTL) {
        return res.json(cachedResult.status);
      }

      // Create a new health status object
      const healthStatus: HealthStatus = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        components: {
          database: { status: 'ok' }
        },
        version,
        uptime: Math.floor((now - startTime) / 1000) // uptime in seconds
      };

      // Check database connectivity
      try {
        const dbStart = Date.now();
        await sequelize.authenticate();
        const dbResponseTime = Date.now() - dbStart;
        healthStatus.components.database.responseTime = dbResponseTime;
        
        // If response time is too high, mark as warning in logs
        if (dbResponseTime > 1000) {
          logger.warn(`Database response time is high: ${dbResponseTime}ms`);
        }
      } catch (error) {
        healthStatus.status = 'error';
        healthStatus.components.database.status = 'error';
        healthStatus.components.database.error = error.message;
        logger.error({ error }, 'Database health check failed');
      }

      // Check Redis connectivity if provided
      if (redisClient) {
        try {
          const redisStart = Date.now();
          await new Promise<void>((resolve, reject) => {
            redisClient.ping((err: Error, result: string) => {
              if (err || result !== 'PONG') {
                reject(err || new Error('Redis ping failed'));
              } else {
                resolve();
              }
            });
          });
          healthStatus.components.redis = {
            status: 'ok',
            responseTime: Date.now() - redisStart
          };
        } catch (error) {
          healthStatus.status = 'error';
          healthStatus.components.redis = {
            status: 'error',
            error: error.message
          };
          logger.error({ error }, 'Redis health check failed');
        }
      }

      // Update the cached result
      cachedResult = {
        timestamp: now,
        status: healthStatus
      };

      // Return the health status
      return res.json(healthStatus);
    } catch (error) {
      logger.error({ error }, 'Health check middleware error');
      return next(error);
    }
  };
}

/**
 * Simplified health check that doesn't require database connection
 * Used for root / endpoint basic availability
 */
export function createBasicHealthCheck() {
  const startTime = Date.now();
  const version = process.env.npm_package_version || '1.0.0';

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // If not a health check endpoint, continue
      if (req.path !== '/') {
        return next();
      }

      // Return a simple health status
      return res.json({
        status: 'ok',
        service: process.env.SERVICE_NAME || 'farmanesia-api',
        timestamp: new Date().toISOString(),
        version,
        uptime: Math.floor((Date.now() - startTime) / 1000) // uptime in seconds
      });
    } catch (error) {
      logger.error({ error }, 'Basic health check middleware error');
      return next(error);
    }
  };
}
