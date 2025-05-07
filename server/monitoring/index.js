require('dotenv').config();
const winston = require('winston');
const { ElasticsearchTransport } = require('winston-elasticsearch');
const prom = require('prom-client');
const express = require('express');

// Initialize Express app for metrics endpoint
const app = express();
const PORT = process.env.MONITORING_PORT || 9090;

// Prometheus metrics
const register = new prom.Registry();
prom.collectDefaultMetrics({ register });

// Custom metrics
let httpRequestDurationMicroseconds;
let httpRequestTotal;
let databaseQueryDurationMs;

try {
  httpRequestDurationMicroseconds = new prom.Histogram({
    name: 'http_request_duration_ms',
    help: 'Duration of HTTP requests in ms',
    labelNames: ['service', 'method', 'route', 'status_code'],
    buckets: [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000]
  });

  httpRequestTotal = new prom.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['service', 'method', 'route', 'status_code']
  });

  databaseQueryDurationMs = new prom.Histogram({
    name: 'database_query_duration_ms',
    help: 'Duration of database queries in ms',
    labelNames: ['service', 'operation', 'success'],
    buckets: [1, 5, 15, 50, 100, 200, 500, 1000]
  });

  // Only register if not already registered
  if (!register.getSingleMetric('http_request_duration_ms')) {
    register.registerMetric(httpRequestDurationMicroseconds);
  }
  if (!register.getSingleMetric('http_requests_total')) {
    register.registerMetric(httpRequestTotal);
  }
  if (!register.getSingleMetric('database_query_duration_ms')) {
    register.registerMetric(databaseQueryDurationMs);
  }
} catch (error) {
  console.error('Error registering Prometheus metrics:', error.message);
  // If metrics are already registered, get them
  httpRequestDurationMicroseconds = register.getSingleMetric('http_request_duration_ms') || httpRequestDurationMicroseconds;
  httpRequestTotal = register.getSingleMetric('http_requests_total') || httpRequestTotal;
  databaseQueryDurationMs = register.getSingleMetric('database_query_duration_ms') || databaseQueryDurationMs;
}

// Winston logger configuration
const loggerOptions = {
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { 
    service: 'farmanesia-evo',
    environment: process.env.NODE_ENV || 'development'
  },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message, service, ...rest }) => {
          return `[${timestamp}] ${level} [${service}]: ${message} ${Object.keys(rest).length ? JSON.stringify(rest) : ''}`;
        })
      )
    })
  ]
};

// Add Elasticsearch transport if configured
if (process.env.ELASTICSEARCH_URL) {
  loggerOptions.transports.push(
    new ElasticsearchTransport({
      level: 'info',
      clientOpts: { node: process.env.ELASTICSEARCH_URL }
    })
  );
}

const logger = winston.createLogger(loggerOptions);

// Create child logger for specific service
function createServiceLogger(serviceName) {
  return logger.child({ service: serviceName });
}

// Middleware for Express to log requests
function requestLoggerMiddleware(serviceName) {
  const serviceLogger = createServiceLogger(serviceName);
  
  return (req, res, next) => {
    const start = Date.now();
    const { method, originalUrl, ip } = req;
    
    // Log request
    serviceLogger.info(`${method} ${originalUrl}`, {
      requestId: req.headers['x-request-id'],
      ip,
      userAgent: req.headers['user-agent']
    });
    
    // Add response listener
    res.on('finish', () => {
      const duration = Date.now() - start;
      const { statusCode } = res;
      
      // Record Prometheus metrics
      httpRequestTotal.inc({ service: serviceName, method, route: originalUrl, status_code: statusCode });
      httpRequestDurationMicroseconds.observe({ service: serviceName, method, route: originalUrl, status_code: statusCode }, duration);
      
      // Log response
      const logMethod = statusCode >= 400 ? 'warn' : 'info';
      serviceLogger[logMethod](`${method} ${originalUrl} ${statusCode} - ${duration}ms`, {
        requestId: req.headers['x-request-id'],
        statusCode,
        duration
      });
    });
    
    next();
  };
}

// Middleware to expose Prometheus metrics
function metricsMiddleware(req, res) {
  res.set('Content-Type', register.contentType);
  register.metrics().then(data => res.end(data));
}

// Start metrics server if running directly
if (require.main === module) {
  app.get('/metrics', metricsMiddleware);
  
  app.listen(PORT, () => {
    logger.info(`Monitoring server started on port ${PORT}`);
  });
}

module.exports = {
  logger,
  createServiceLogger,
  requestLoggerMiddleware,
  metricsMiddleware,
  metrics: {
    httpRequestDurationMicroseconds,
    httpRequestTotal,
    databaseQueryDurationMs
  }
};
