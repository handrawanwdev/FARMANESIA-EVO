import pino from 'pino';
import { v4 as uuidv4 } from 'uuid';

// Optional pino-elasticsearch import
let pinoElastic: any = null;
try {
  pinoElastic = require('pino-elasticsearch');
} catch (error) {
  console.warn('pino-elasticsearch not available, Elasticsearch logging disabled');
}

// Environment variables with defaults
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
const ELASTICSEARCH_ENABLED = process.env.ELASTICSEARCH_ENABLED === 'true';
const ELASTICSEARCH_NODE = process.env.ELASTICSEARCH_NODE || 'http://elasticsearch:9200';
const ELASTICSEARCH_INDEX = process.env.ELASTICSEARCH_INDEX || 'farmanesia-logs';
const SERVICE_NAME = process.env.SERVICE_NAME || 'farmanesia-api';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Create Elasticsearch stream if enabled
const streams: pino.DestinationStream[] = [];

// Always add console transport
streams.push({ 
  stream: process.stdout 
});

// Add Elasticsearch transport if enabled and available
if (ELASTICSEARCH_ENABLED && pinoElastic) {
  try {
    const elasticTransport = pinoElastic({
      node: ELASTICSEARCH_NODE,
      index: ELASTICSEARCH_INDEX,
      flushBytes: 1000,
      flushInterval: 1000,
    });

    streams.push({
      stream: elasticTransport
    });
  } catch (error) {
    console.warn('Failed to initialize Elasticsearch transport:', error);
  }
}

// Create base logger
const baseLogger = pino(
  {
    level: LOG_LEVEL,
    base: {
      service: SERVICE_NAME,
      environment: NODE_ENV,
      version: process.env.npm_package_version,
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: {
      level: (label) => {
        return { level: label };
      },
    },
    redact: {
      paths: [
        'password',
        'passwordHash',
        'secret',
        'token',
        'jwt',
        'authorization',
        'cookie',
        'apiKey',
        '*.password',
        '*.passwordHash',
        '*.secret',
        '*.token',
        '*.jwt',
        '*.authorization',
        '*.cookie',
        '*.apiKey',
      ],
      censor: '[REDACTED]',
    },
  },
  pino.multistream(streams)
);

/**
 * Get a logger instance for a specific component
 * @param component Name of the component
 * @returns Pino logger instance
 */
export function getLogger(component: string) {
  return baseLogger.child({ component });
}

/**
 * Express middleware for request logging
 */
export function requestLogger() {
  const logger = getLogger('http');
  
  return (req, res, next) => {
    // Add request ID if not present
    req.id = req.headers['x-request-id'] || uuidv4();
    res.setHeader('x-request-id', req.id);
    
    // Time request start
    const start = Date.now();
    
    // Log incoming request
    logger.info({
      requestId: req.id,
      method: req.method,
      url: req.originalUrl || req.url,
      ip: req.ip,
      headers: {
        'user-agent': req.get('user-agent'),
        'content-length': req.get('content-length'),
        'content-type': req.get('content-type'),
        'x-forwarded-for': req.get('x-forwarded-for'),
        host: req.get('host'),
      }
    }, `Incoming ${req.method} ${req.originalUrl || req.url}`);
    
    // On response finish, log the response details
    res.on('finish', () => {
      const responseTime = Date.now() - start;
      const logLevel = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
      
      logger[logLevel]({
        requestId: req.id,
        method: req.method,
        url: req.originalUrl || req.url,
        statusCode: res.statusCode,
        responseTime,
        contentLength: res.get('content-length'),
      }, `${req.method} ${req.originalUrl || req.url} ${res.statusCode} - ${responseTime}ms`);
    });
    
    return next();
  };
}

/**
 * Custom error logger for Pino
 */
export function errorLogger() {
  const logger = getLogger('error');
  
  return (err, req, res, next) => {
    logger.error({
      requestId: req.id,
      method: req.method,
      url: req.originalUrl || req.url,
      error: {
        name: err.name,
        message: err.message,
        stack: err.stack,
      },
    }, `Error in ${req.method} ${req.originalUrl || req.url}: ${err.message}`);
    
    next(err);
  };
}
