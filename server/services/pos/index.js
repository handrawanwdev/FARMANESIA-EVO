require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Sequelize } = require('sequelize');
const { createServiceLogger, requestLoggerMiddleware, metricsMiddleware } = require('../../monitoring');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 4005;
const serviceName = 'pos-service';

// Initialize logger
const logger = createServiceLogger(serviceName);

// Database connection
const dbUrl = process.env.POS_DB_URL || process.env.DATABASE_URL;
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
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('combined'));
app.use(requestLoggerMiddleware(serviceName));

// Color scheme configuration from environment variables - red-orange theme for POS
const colorScheme = {
  name: process.env.COLOR_SCHEME || 'red-orange',
  gradientFrom: process.env.GRADIENT_FROM || 'red-500',
  gradientTo: process.env.GRADIENT_TO || 'orange-400',
  borderColor: 'border-red-100',
  activeBg: 'bg-gradient-to-r from-red-500 to-orange-400',
  hoverBg: 'bg-red-50',
  hoverText: 'text-red-600'
};

// Routes
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: serviceName,
    timestamp: new Date().toISOString()
  });
});

app.get('/metrics', metricsMiddleware);

// POS UI Configuration route - returns UI configuration for POS
app.get('/api/pos/ui-config', (req, res) => {
  // Sesuai dengan memori USER tentang customization UI pada modul POS Kasir
  const posUiConfig = {
    colorScheme,
    productCard: {
      showImage: false,
      showGradientHeader: true,
      useDynamicCategoryIcon: true,
      cleanLayout: true,
      minimalDecorative: true
    },
    header: {
      showShiftIndicator: false
    },
    cart: {
      maintainCardSize: true
    }
  };
  
  res.status(200).json(posUiConfig);
});

// Mock data for products API
app.get('/api/pos/products', (req, res) => {
  const mockProducts = [
    {
      id: 1,
      code: 'MED001',
      name: 'Paracetamol 500mg',
      category: 'Analgesic',
      categoryIcon: 'pill',
      stock: 250,
      price: 15000,
      unit: 'tablet'
    },
    {
      id: 2,
      code: 'MED002',
      name: 'Amoxicillin 500mg',
      category: 'Antibiotic',
      categoryIcon: 'capsule',
      stock: 120,
      price: 25000,
      unit: 'capsule'
    },
    {
      id: 3,
      code: 'MED003',
      name: 'Vitamin C 1000mg',
      category: 'Vitamin',
      categoryIcon: 'tablets',
      stock: 180,
      price: 35000,
      unit: 'tablet'
    },
    {
      id: 4,
      code: 'MED004',
      name: 'Antasida Doen',
      category: 'Gastrointestinal',
      categoryIcon: 'medicine-bottle',
      stock: 95,
      price: 12000,
      unit: 'bottle'
    },
    {
      id: 5,
      code: 'MED005',
      name: 'Asam Mefenamat 500mg',
      category: 'Analgesic',
      categoryIcon: 'pill',
      stock: 110,
      price: 8000,
      unit: 'tablet'
    }
  ];
  
  res.status(200).json({
    status: 'success',
    data: mockProducts
  });
});

// Mock data for active transactions
app.get('/api/pos/transactions/active', (req, res) => {
  const mockActiveTransactions = {
    id: 'TRX-20250505-001',
    customer: null,
    cashier: 'John Doe',
    items: [
      {
        id: 1,
        productId: 1,
        name: 'Paracetamol 500mg',
        quantity: 2,
        price: 15000,
        subtotal: 30000
      }
    ],
    subtotal: 30000,
    tax: 3000,
    discount: 0,
    total: 33000,
    createdAt: new Date().toISOString()
  };
  
  res.status(200).json({
    status: 'success',
    data: mockActiveTransactions
  });
});

// Define API routes
const productsRouter = require('./routes/products');
const transactionsRouter = require('./routes/transactions');
const customersRouter = require('./routes/customers');
const shiftsRouter = require('./routes/shifts');
const reportsRouter = require('./routes/reports');

// Mount routers - commented out until route files are created
// app.use('/api/pos/products', productsRouter);
// app.use('/api/pos/transactions', transactionsRouter);
// app.use('/api/pos/customers', customersRouter);
// app.use('/api/pos/shifts', shiftsRouter);
// app.use('/api/pos/reports', reportsRouter);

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
