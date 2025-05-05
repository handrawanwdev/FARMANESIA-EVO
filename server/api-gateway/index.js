require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const { createServiceLogger, requestLoggerMiddleware, metricsMiddleware } = require('../monitoring');
const setupSwaggerUI = require('./swagger-config');

const app = express();
const PORT = process.env.PORT || 8080;
const logger = createServiceLogger('api-gateway');

// Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['http://localhost:7072', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('combined'));
app.use(requestLoggerMiddleware('api-gateway'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Terlalu banyak permintaan, coba lagi nanti'
  }
});

app.use(limiter);

// JWT Authentication Middleware
const authenticateJWT = (req, res, next) => {
  const token = req.cookies.token || (req.headers.authorization && req.headers.authorization.split(' ')[1]);
  
  if (!token) {
    return next(); // Allow unauthenticated access to public routes
  }

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET || 'farmanesia-secret-key');
    req.user = user;
    next();
  } catch (error) {
    res.clearCookie('token');
    return next();
  }
};

app.use(authenticateJWT);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'api-gateway',
    timestamp: new Date().toISOString()
  });
});

// Metrics endpoint
app.get('/metrics', metricsMiddleware);

// Service discovery from registry
async function discoverServices() {
  try {
    if (process.env.SERVICE_REGISTRY_URL) {
      const response = await axios.get(`${process.env.SERVICE_REGISTRY_URL}/services`);
      return response.data;
    }
    
    // Fallback to static configuration if service registry is not available
    return getStaticServiceConfig();
  } catch (error) {
    logger.error('Error discovering services:', error.message);
    return getStaticServiceConfig();
  }
}

// Static service configuration (fallback if service registry is unavailable)
function getStaticServiceConfig() {
  return [
    {
      name: 'auth-service',
      path: '/api/auth',
      url: process.env.AUTH_SERVICE_URL || 'http://auth-service:4000'
    },
    {
      name: 'finance-service',
      path: '/api/finance',
      url: process.env.FINANCE_SERVICE_URL || 'http://finance-service:4001'
    },
    {
      name: 'inventory-service',
      path: '/api/inventory',
      url: process.env.INVENTORY_SERVICE_URL || 'http://inventory-service:4002'
    },
    {
      name: 'purchasing-service',
      path: '/api/purchasing',
      url: process.env.PURCHASING_SERVICE_URL || 'http://purchasing-service:4003'
    },
    {
      name: 'dashboard-service',
      path: '/api/dashboard',
      url: process.env.DASHBOARD_SERVICE_URL || 'http://dashboard-service:4004'
    },
    {
      name: 'pos-service',
      path: '/api/pos',
      url: process.env.POS_SERVICE_URL || 'http://pos-service:4005'
    },
    {
      name: 'customers-service',
      path: '/api/customers',
      url: process.env.CUSTOMERS_SERVICE_URL || 'http://customers-service:4006'
    },
    {
      name: 'schedules-service',
      path: '/api/schedules',
      url: process.env.SCHEDULES_SERVICE_URL || 'http://schedules-service:4007'
    },
    {
      name: 'notifications-service',
      path: '/api/notifications',
      url: process.env.NOTIFICATIONS_SERVICE_URL || 'http://notifications-service:4008'
    },
    {
      name: 'approvals-service',
      path: '/api/approvals',
      url: process.env.APPROVALS_SERVICE_URL || 'http://approvals-service:4009'
    },
    {
      name: 'billing-service',
      path: '/api/billing',
      url: process.env.BILLING_SERVICE_URL || 'http://billing-service:4010'
    },
    {
      name: 'settings-service',
      path: '/api/settings',
      url: process.env.SETTINGS_SERVICE_URL || 'http://settings-service:4011'
    }
  ];
}

// Route protection middleware
const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Autentikasi diperlukan'
    });
  }
  next();
};

// Role-based access control middleware
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autentikasi diperlukan'
      });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Akses tidak diizinkan'
      });
    }
    
    next();
  };
};

// Define proxies for each service
async function setupProxies() {
  const services = await discoverServices();
  
  services.forEach(service => {
    logger.info(`Setting up proxy for ${service.name} at ${service.path}`);
    
    // Define custom auth requirements for specific services
    let authMiddleware = [];
    
    // Public routes - no auth required
    if (service.name === 'auth-service') {
      // Auth service is mostly public
      authMiddleware = [];
    } 
    // Protected routes - auth required
    else if (['finance-service', 'inventory-service', 'purchasing-service', 'dashboard-service'].includes(service.name)) {
      // Admin/manager only routes
      authMiddleware = [requireAuth, requireRole(['ADMIN', 'MANAGER'])];
    }
    else if (['pos-service'].includes(service.name)) {
      // Cashier routes
      authMiddleware = [requireAuth, requireRole(['ADMIN', 'MANAGER', 'CASHIER'])];
    }
    else if (['approvals-service'].includes(service.name)) {
      // Admin only routes
      authMiddleware = [requireAuth, requireRole(['ADMIN'])];
    }
    else {
      // Default protection - any authenticated user
      authMiddleware = [requireAuth];
    }
    
    // Apply specific auth middleware to protected paths, but keep public endpoints accessible
    // This creates more fine-grained control than applying middleware to the entire service
    app.use(service.path, (req, res, next) => {
      // Determine if this is a public endpoint that doesn't need auth
      // Examples: login, register, public health checks
      const isPublicEndpoint = 
        (service.name === 'auth-service' && 
          (req.path.includes('/login') || 
           req.path.includes('/register') || 
           req.path.includes('/health'))) || 
        req.path.includes('/health') ||
        req.path.includes('/metrics') ||
        (req.path.includes('/ui-config') && req.method === 'GET');
      
      if (isPublicEndpoint) {
        return next();
      }
      
      // Apply auth middleware chain
      let middlewareIndex = 0;
      
      function runMiddleware() {
        // If we've run through all middleware, proceed to the route
        if (middlewareIndex >= authMiddleware.length) {
          return next();
        }
        
        // Otherwise, call the next middleware in the chain
        const currentMiddleware = authMiddleware[middlewareIndex];
        middlewareIndex++;
        
        currentMiddleware(req, res, runMiddleware);
      }
      
      runMiddleware();
    });
    
    // Create proxy middleware for the service
    app.use(service.path, createProxyMiddleware({
      target: service.url,
      changeOrigin: true,
      pathRewrite: {
        [`^${service.path}`]: '/api' // Rewrite path to /api for the target service
      },
      onProxyReq: (proxyReq, req, res) => {
        // Forward user information if authenticated
        if (req.user) {
          proxyReq.setHeader('X-User-ID', req.user.id);
          proxyReq.setHeader('X-User-Role', req.user.role);
          proxyReq.setHeader('X-Tenant-ID', req.user.tenant_id);
          
          // If body exists and content-type is json, restream the body
          if (req.body && Object.keys(req.body).length > 0 && req.headers['content-type'] && req.headers['content-type'].includes('application/json')) {
            const bodyData = JSON.stringify(req.body);
            proxyReq.setHeader('Content-Type', 'application/json');
            proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
            proxyReq.write(bodyData);
          }
        }
      }
    }));
    
    console.log(`Proxy configured for ${service.name} service at ${service.path} -> ${service.url}`);
  });
}

// Setup Swagger UI
setupSwaggerUI(app);

// Configure routes
const setupRoutes = () => {
  // AUTH Service routes
  app.use('/api/auth', createProxyMiddleware({
    target: 'http://auth-service:4000',
    changeOrigin: true,
    pathRewrite: { '^/api/auth': '/api' }
  }));
  
  // FINANCE Service routes
  app.use('/api/finance', createProxyMiddleware({
    target: 'http://finance-service:4001',
    changeOrigin: true,
    pathRewrite: { '^/api/finance': '/api' }
  }));
  
  // INVENTORY Service routes
  app.use('/api/inventory', createProxyMiddleware({
    target: 'http://inventory-service:4002',
    changeOrigin: true,
    pathRewrite: { '^/api/inventory': '/api' }
  }));
  
  // POS Service routes
  app.use('/api/pos', createProxyMiddleware({
    target: 'http://pos-service:4005',
    changeOrigin: true,
    pathRewrite: { '^/api/pos': '/api' }
  }));
  
  // PURCHASING Service routes
  app.use('/api/purchasing', createProxyMiddleware({
    target: 'http://purchasing-service:4003',
    changeOrigin: true,
    pathRewrite: { '^/api/purchasing': '/api' }
  }));
  
  // DASHBOARD Service routes
  app.use('/api/dashboard', createProxyMiddleware({
    target: 'http://dashboard-service:4004',
    changeOrigin: true,
    pathRewrite: { '^/api/dashboard': '/api' }
  }));
  
  // CUSTOMERS Service routes
  app.use('/api/customers', createProxyMiddleware({
    target: 'http://customers-service:4006',
    changeOrigin: true,
    pathRewrite: { '^/api/customers': '/api' }
  }));
  app.use('/api/segments', createProxyMiddleware({
    target: 'http://customers-service:4006',
    changeOrigin: true,
    pathRewrite: { '^/api/segments': '/api/segments' }
  }));
  app.use('/api/integrations/customer', createProxyMiddleware({
    target: 'http://customers-service:4006',
    changeOrigin: true,
    pathRewrite: { '^/api/integrations/customer': '/api/integrations/customer' }
  }));
  
  // SCHEDULES Service routes
  app.use('/api/employees', createProxyMiddleware({
    target: 'http://schedules-service:4007',
    changeOrigin: true,
    pathRewrite: { '^/api/employees': '/api/employees' }
  }));
  app.use('/api/schedules', createProxyMiddleware({
    target: 'http://schedules-service:4007',
    changeOrigin: true,
    pathRewrite: { '^/api/schedules': '/api/schedules' }
  }));
  app.use('/api/services', createProxyMiddleware({
    target: 'http://schedules-service:4007',
    changeOrigin: true,
    pathRewrite: { '^/api/services': '/api/services' }
  }));
  app.use('/api/appointments', createProxyMiddleware({
    target: 'http://schedules-service:4007',
    changeOrigin: true,
    pathRewrite: { '^/api/appointments': '/api/appointments' }
  }));
  app.use('/api/integrations/segment-appointment-stats', createProxyMiddleware({
    target: 'http://schedules-service:4007',
    changeOrigin: true,
    pathRewrite: { '^/api/integrations/segment-appointment-stats': '/api/integrations/segment-appointment-stats' }
  }));
  
  // NOTIFICATIONS Service routes
  app.use('/api/notifications', createProxyMiddleware({
    target: 'http://notifications-service:4008',
    changeOrigin: true,
    pathRewrite: { '^/api/notifications': '/api' }
  }));
  
  // APPROVAL Service routes
  app.use('/api/approvals', createProxyMiddleware({
    target: 'http://approvals-service:4009',
    changeOrigin: true,
    pathRewrite: { '^/api/approvals': '/api' }
  }));
  
  // BILLING Service routes
  app.use('/api/billing', createProxyMiddleware({
    target: 'http://billing-service:4010',
    changeOrigin: true,
    pathRewrite: { '^/api/billing': '/api' }
  }));
  
  // SETTINGS Service routes
  app.use('/api/settings', createProxyMiddleware({
    target: 'http://settings-service:4011',
    changeOrigin: true,
    pathRewrite: { '^/api/settings': '/api' }
  }));
  
  // Fallback for service discovery via Consul
  app.use('/api/*', async (req, res, next) => {
    try {
      const servicePath = req.path.split('/')[2]; // Extract service name from path
      if (servicePath) {
        const serviceHost = await consulClient.catalog.service.nodes(servicePath);
        if (serviceHost.length > 0) {
          const targetHost = serviceHost[0].ServiceAddress;
          const targetPort = serviceHost[0].ServicePort;
          // Dynamically create proxy to discovered service
          createProxyMiddleware({
            target: `http://${targetHost}:${targetPort}`,
            changeOrigin: true,
            pathRewrite: { [`^/api/${servicePath}`]: '' }
          })(req, res, next);
          return;
        }
      }
      next();
    } catch (error) {
      logger.error(`Service discovery error: ${error.message}`);
      next();
    }
  });
};

// Start server and setup proxies
app.listen(PORT, async () => {
  console.log(`API Gateway running on port ${PORT}`);
  await setupProxies();
  setupRoutes();
  
  // Register with service registry if available
  if (process.env.SERVICE_REGISTRY_URL) {
    try {
      await axios.put(`${process.env.SERVICE_REGISTRY_URL}/register`, {
        name: 'api-gateway',
        host: process.env.HOST || 'localhost',
        port: PORT,
        health: '/health'
      });
      logger.info('Registered with service registry');
    } catch (error) {
      logger.error('Failed to register with service registry:', error.message);
    }
  }
});

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  
  // Deregister from service registry
  if (process.env.SERVICE_REGISTRY_URL) {
    try {
      await axios.delete(`${process.env.SERVICE_REGISTRY_URL}/register/api-gateway`);
      logger.info('Deregistered from service registry');
    } catch (error) {
      logger.error('Failed to deregister from service registry:', error.message);
    }
  }
  
  process.exit(0);
});

module.exports = app;
