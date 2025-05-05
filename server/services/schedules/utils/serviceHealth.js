/**
 * Utility untuk mengecek kesehatan layanan dan koneksi antar microservices
 * pada aplikasi Farmanesia-EVO
 */

const axios = require('axios');
const { Sequelize } = require('sequelize');
const config = require('../config/config');
const db = require('../models');
const logger = require('./logger');

const SERVICES = {
  CUSTOMERS: {
    name: 'Customers Service',
    url: process.env.CUSTOMERS_SERVICE_URL || 'http://customers-service:3000',
    healthEndpoint: '/health'
  },
  API_GATEWAY: {
    name: 'API Gateway',
    url: process.env.API_GATEWAY_URL || 'http://api-gateway:3000',
    healthEndpoint: '/health'
  },
  SERVICE_REGISTRY: {
    name: 'Service Registry',
    url: process.env.SERVICE_REGISTRY_URL || 'http://service-registry:8500',
    healthEndpoint: '/v1/health/service/schedules'
  }
};

/**
 * Memeriksa koneksi database
 */
async function checkDatabase() {
  try {
    const sequelize = new Sequelize(config.database, config.username, config.password, {
      host: config.host,
      dialect: config.dialect,
      pool: config.pool,
      logging: false
    });
    
    await sequelize.authenticate();
    return {
      name: 'Database',
      status: 'healthy',
      message: 'Database connection is established successfully.',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error(`Database connection error: ${error.message}`);
    return {
      name: 'Database',
      status: 'unhealthy',
      message: `Database connection failed: ${error.message}`,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Memeriksa kesehatan service lain
 * @param {Object} service - Informasi layanan yang akan diperiksa
 */
async function checkServiceHealth(service) {
  try {
    const response = await axios.get(`${service.url}${service.healthEndpoint}`, {
      timeout: 3000 // 3 seconds timeout
    });
    
    if (response.status === 200) {
      return {
        name: service.name,
        status: 'healthy',
        message: `Connection to ${service.name} is established successfully.`,
        timestamp: new Date().toISOString()
      };
    } else {
      return {
        name: service.name,
        status: 'degraded',
        message: `Connection to ${service.name} responded with status: ${response.status}`,
        timestamp: new Date().toISOString()
      };
    }
  } catch (error) {
    logger.error(`Service health check error for ${service.name}: ${error.message}`);
    return {
      name: service.name,
      status: 'unhealthy',
      message: `Connection to ${service.name} failed: ${error.message}`,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Memeriksa internal health status dari service
 */
function checkServiceStatus() {
  const memoryUsage = process.memoryUsage();
  const uptime = process.uptime();
  
  return {
    name: 'Schedules Service',
    status: 'healthy',
    message: 'Service is running',
    timestamp: new Date().toISOString(),
    metrics: {
      uptime: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${Math.floor(uptime % 60)}s`,
      memoryUsage: {
        rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
        heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
        heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`,
        external: `${Math.round(memoryUsage.external / 1024 / 1024)} MB`
      }
    }
  };
}

/**
 * Mengecek keseluruhan health dari service
 */
async function checkServiceHealth() {
  const dbStatus = await checkDatabase();
  const serviceStatus = checkServiceStatus();
  
  // Check dependent services in parallel
  const servicesHealth = await Promise.all(
    Object.values(SERVICES).map(service => checkServiceHealth(service))
  );
  
  // Combine all health checks
  const allChecks = [serviceStatus, dbStatus, ...servicesHealth];
  
  // Determine overall status
  let overallStatus = 'healthy';
  if (allChecks.some(check => check.status === 'unhealthy')) {
    overallStatus = 'unhealthy';
  } else if (allChecks.some(check => check.status === 'degraded')) {
    overallStatus = 'degraded';
  }
  
  return {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    services: allChecks
  };
}

module.exports = {
  checkServiceHealth,
  SERVICES
};
