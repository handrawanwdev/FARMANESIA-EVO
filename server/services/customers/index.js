require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { Sequelize } = require('sequelize');
const { createServiceLogger, setupPrometheusMetrics, createMetricsMiddleware, requestLoggerMiddleware, metrics } = require('../../monitoring');

// Import routes
const customersRoutes = require('./routes/customers');
const segmentsRoutes = require('./routes/segments');
const integrationsRoutes = require('./routes/integrations');

// Initialize express app
const app = express();
const PORT = process.env.PORT || 4006;
const serviceName = 'customers-service';

// Setup logger
const logger = createServiceLogger(serviceName);

// Setup Prometheus metrics
const { metricsMiddleware, prometheusRegistry } = setupPrometheusMetrics('customers_service');

// Database connection
const dbUrl = process.env.CUSTOMERS_DB_URL || process.env.DATABASE_URL;
const sequelize = new Sequelize(dbUrl, {
  logging: (msg) => logger.debug(msg)
});

// Test database connection
async function testDbConnection() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established successfully');
    return true;
  } catch (error) {
    logger.error(`Unable to connect to the database: ${error.message}`);
    return false;
  }
}

// Middleware
app.use(cors({
  origin: ['http://localhost:7072', 'http://localhost:3000', process.env.FRONTEND_URL || 'http://farmanesia-frontend:7072'],
  credentials: true
}));
app.use(helmet());
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(metricsMiddleware);
app.use(requestLoggerMiddleware(serviceName));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const healthStatus = await serviceHealth.checkServiceHealth();
    
    res.status(healthStatus.status === 'healthy' ? 200 : 
               healthStatus.status === 'degraded' ? 200 : 500)
      .json(healthStatus);
  } catch (error) {
    logger.error('Error checking service health:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to check service health',
      timestamp: new Date().toISOString()
    });
  }
});

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', prometheusRegistry.contentType);
  res.end(await prometheusRegistry.metrics());
});

// Register routes
app.use('/api/customers', customersRoutes);
app.use('/api/segments', segmentsRoutes);
app.use('/api/integrations', integrationsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, async () => {
  logger.info(`${serviceName} running on port ${PORT}`);
  await testDbConnection();
  
  // Register with service registry
  if (process.env.SERVICE_REGISTRY_URL) {
    try {
      const axios = require('axios');
      await axios.put(`${process.env.SERVICE_REGISTRY_URL}/register`, {
        name: serviceName,
        host: process.env.HOST || 'localhost',
        port: PORT,
        health: `/health`
      });
      logger.info(`Registered with service registry`);
    } catch (error) {
      logger.error(`Failed to register with service registry: ${error.message}`);
    }
  }
});

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  
  // Deregister from service registry
  if (process.env.SERVICE_REGISTRY_URL) {
    try {
      const axios = require('axios');
      await axios.delete(`${process.env.SERVICE_REGISTRY_URL}/register/${serviceName}`);
      logger.info(`Deregistered from service registry`);
    } catch (error) {
      logger.error(`Failed to deregister from service registry: ${error.message}`);
    }
  }
  
  process.exit(0);
});

module.exports = app;
