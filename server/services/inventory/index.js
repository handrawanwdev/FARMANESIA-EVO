require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Sequelize } = require('sequelize');
const { createServiceLogger, requestLoggerMiddleware, metricsMiddleware } = require('../../monitoring');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 4002;
const serviceName = 'inventory-service';

// Initialize logger
const logger = createServiceLogger(serviceName);

// Database connection
const dbUrl = process.env.INVENTORY_DB_URL || process.env.DATABASE_URL;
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

// Color scheme configuration from environment variables - red-orange theme
const colorScheme = {
  name: process.env.COLOR_SCHEME || 'red-orange',
  gradientFrom: process.env.GRADIENT_FROM || 'red-600',
  gradientTo: process.env.GRADIENT_TO || 'orange-500',
  borderColor: 'border-red-100',
  activeBg: 'bg-gradient-to-r from-red-600 to-orange-500',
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

// Inventory home route - returns navigation configuration
app.get('/api/inventory/navigation', (req, res) => {
  // Menyediakan konfigurasi navigasi horizontal sesuai dengan memori USER
  const inventoryNavigation = [
    { name: 'Beranda', path: '/inventory', icon: 'home' },
    { name: 'Produk', path: '/inventory/products', icon: 'box' },
    { name: 'Stock Opname', path: '/inventory/stock-opname', icon: 'clipboard-check' },
    { name: 'Kadaluarsa', path: '/inventory/expiry', icon: 'calendar-x' },
    { name: 'Laporan', path: '/inventory/reports', icon: 'file-chart' },
    { name: 'Penerimaan Barang', path: '/inventory/goods-reception', icon: 'truck-loading' },
    { name: 'Penyesuaian', path: '/inventory/adjustments', icon: 'sliders' },
    { name: 'Grafik Stok', path: '/inventory/stock-charts', icon: 'chart-bar' }
  ];
  
  res.status(200).json({
    navigation: inventoryNavigation,
    colorScheme
  });
});

// Define API routes
const productsRouter = require('./routes/products');
const stockOpnameRouter = require('./routes/stock-opname');
const expiryRouter = require('./routes/expiry');
const reportsRouter = require('./routes/reports');
const goodsReceptionRouter = require('./routes/goods-reception');
const adjustmentsRouter = require('./routes/adjustments');
const stockChartsRouter = require('./routes/stock-charts');

// Mount routers - commented out until route files are created
// app.use('/api/inventory/products', productsRouter);
// app.use('/api/inventory/stock-opname', stockOpnameRouter);
// app.use('/api/inventory/expiry', expiryRouter);
// app.use('/api/inventory/reports', reportsRouter);
// app.use('/api/inventory/goods-reception', goodsReceptionRouter);
// app.use('/api/inventory/adjustments', adjustmentsRouter);
// app.use('/api/inventory/stock-charts', stockChartsRouter);

// Mock data for products API (using "Data Mock First" approach)
app.get('/api/inventory/products', (req, res) => {
  const mockProducts = [
    {
      id: 1,
      code: 'MED001',
      name: 'Paracetamol 500mg',
      category: 'Analgesic',
      stock: 250,
      minStock: 50,
      price: 15000,
      expiry: '2025-12-31',
      supplier: 'PT. Farma Utama',
      location: 'Rak A-01'
    },
    {
      id: 2,
      code: 'MED002',
      name: 'Amoxicillin 500mg',
      category: 'Antibiotic',
      stock: 120,
      minStock: 30,
      price: 25000,
      expiry: '2025-10-15',
      supplier: 'PT. Medika Sejahtera',
      location: 'Rak B-03'
    },
    {
      id: 3,
      code: 'MED003',
      name: 'Vitamin C 1000mg',
      category: 'Vitamin',
      stock: 180,
      minStock: 40,
      price: 35000,
      expiry: '2026-05-20',
      supplier: 'PT. Sehat Selalu',
      location: 'Rak C-02'
    }
  ];
  
  res.status(200).json({
    status: 'success',
    data: mockProducts
  });
});

// Mock data for stock analytics
app.get('/api/inventory/analytics', (req, res) => {
  const mockAnalytics = {
    totalProducts: 320,
    lowStock: 12,
    expiringWithin30Days: 8,
    valueOfInventory: 24500000,
    mostMovingProducts: [
      { name: 'Paracetamol 500mg', quantity: 150 },
      { name: 'Vitamin C 1000mg', quantity: 110 },
      { name: 'Amoxicillin 500mg', quantity: 95 }
    ],
    stockByCategory: [
      { category: 'Analgesic', count: 58 },
      { category: 'Antibiotic', count: 45 },
      { category: 'Vitamin', count: 62 },
      { category: 'Supplement', count: 73 },
      { category: 'Herbal', count: 42 },
      { category: 'Medical Devices', count: 40 }
    ],
    monthlyStockMovement: [
      { month: 'Jan', in: 320, out: 280 },
      { month: 'Feb', in: 350, out: 310 },
      { month: 'Mar', in: 400, out: 360 },
      { month: 'Apr', in: 420, out: 390 },
      { month: 'May', in: 380, out: 350 },
      { month: 'Jun', in: 450, out: 420 }
    ]
  };
  
  res.status(200).json({
    status: 'success',
    data: mockAnalytics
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
