require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Sequelize } = require('sequelize');
const { createServiceLogger, requestLoggerMiddleware, metricsMiddleware, metrics } = require('../../monitoring');
const path = require('path');
const fs = require('fs');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 4004;
const serviceName = 'dashboard-service';

// Initialize logger
const logger = createServiceLogger(serviceName);

// Database connection
const dbUrl = process.env.DASHBOARD_DB_URL || process.env.DATABASE_URL;
const sequelize = new Sequelize(dbUrl, {
  logging: (msg) => logger.debug(msg)
});

// Load BI Dashboard Adapter
let dashboardAdapter;
try {
  // Check if bi-dashboard-adapter.js exists
  const adapterPath = path.join(__dirname, '../../sequelize/adapters/bi-dashboard-adapter.js');
  if (fs.existsSync(adapterPath)) {
    dashboardAdapter = require('../../sequelize/adapters/bi-dashboard-adapter');
    logger.info('BI Dashboard Adapter loaded successfully');
  } else {
    logger.warn('BI Dashboard Adapter not found at path:', adapterPath);
    dashboardAdapter = null;
  }
} catch (error) {
  logger.error('Error loading BI Dashboard Adapter:', error.message);
  dashboardAdapter = null;
}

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
app.use(cors({
  origin: ['http://localhost:7072', 'http://localhost:3000', process.env.FRONTEND_URL || 'http://farmanesia-frontend:7072'],
  credentials: true
}));
app.use(express.json());
app.use(morgan('combined'));
app.use(requestLoggerMiddleware(serviceName));

// Helper - Database Query Timer
const measureDbQuery = async (operation, callback) => {
  const startTime = Date.now();
  let success = false;
  
  try {
    const result = await callback();
    success = true;
    return result;
  } catch (error) {
    throw error;
  } finally {
    const duration = Date.now() - startTime;
    metrics.databaseQueryDurationMs.observe({ 
      service: serviceName, 
      operation, 
      success: success.toString() 
    }, duration);
  }
};

// JWT Authentication Helper (simplified from authOptions for dashboard)
const authenticateRequest = (req) => {
  // Development mode bypass untuk testing
  if (process.env.NODE_ENV === 'development' && process.env.SKIP_AUTH === 'true') {
    return { id: 1, email: 'dev@farmanesia.com', role: 'ADMIN', tenant_id: 1 };
  }

  // Check auth cookie or header
  const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return null;
  }
  
  try {
    // Use JWT_SECRET from environment variable or fallback
    const jwt = require('jsonwebtoken');
    const secret = process.env.JWT_SECRET || 'farmanesia-secret-jwt-multi-tenant';
    return jwt.verify(token, secret);
  } catch (error) {
    logger.error('Authentication error:', error.message);
    return null;
  }
};

// Color scheme configuration from environment variables - red-orange theme
const colorScheme = {
  name: 'red-orange',
  gradientFrom: 'red-600',
  gradientTo: 'orange-500',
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

// Mock data for integrated dashboard
const getMockDashboardData = (module) => {
  const mockData = {
    finance: {
      totalIncome: 42500000,
      totalExpense: 35750000,
      balance: 6750000,
      incomeVsExpenseMonthly: {
        months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        income: [32000000, 38500000, 42000000, 45500000, 41000000, 42500000],
        expense: [28000000, 32500000, 34000000, 36000000, 33500000, 35750000]
      },
      recentTransactions: [
        { type: 'income', description: 'Penjualan obat', amount: 5250000, date: '2025-05-04T10:30:00Z' },
        { type: 'expense', description: 'Pembelian stok', amount: 3800000, date: '2025-05-03T14:45:00Z' },
        { type: 'income', description: 'Penjualan alat kesehatan', amount: 2750000, date: '2025-05-02T09:15:00Z' },
        { type: 'expense', description: 'Gaji karyawan', amount: 12500000, date: '2025-05-01T16:00:00Z' },
        { type: 'income', description: 'Penjualan suplemen', amount: 1850000, date: '2025-04-30T11:20:00Z' }
      ]
    },
    inventory: {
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
    },
    purchasing: {
      monthlyPurchases: [
        { month: 'Jan', value: 28000000 },
        { month: 'Feb', value: 32500000 },
        { month: 'Mar', value: 34000000 },
        { month: 'Apr', value: 36000000 },
        { month: 'May', value: 33500000 },
        { month: 'Jun', value: 35750000 }
      ],
      supplierDistribution: [
        { supplier: 'PT. Farma Utama', percentage: 35 },
        { supplier: 'PT. Medika Sejahtera', percentage: 25 },
        { supplier: 'PT. Sehat Selalu', percentage: 20 },
        { supplier: 'PT. Apotek Sentral', percentage: 15 },
        { supplier: 'Others', percentage: 5 }
      ],
      upcomingDeliveries: [
        { supplier: 'PT. Farma Utama', order: 'PO-2025-001', date: '2025-05-10', value: 12500000 },
        { supplier: 'PT. Medika Sejahtera', order: 'PO-2025-002', date: '2025-05-15', value: 8750000 },
        { supplier: 'PT. Sehat Selalu', order: 'PO-2025-003', date: '2025-05-20', value: 6250000 }
      ]
    },
    sales: {
      monthlySales: [
        { month: 'Jan', value: 32000000 },
        { month: 'Feb', value: 38500000 },
        { month: 'Mar', value: 42000000 },
        { month: 'Apr', value: 45500000 },
        { month: 'May', value: 41000000 },
        { month: 'Jun', value: 42500000 }
      ],
      topSellingProducts: [
        { product: 'Paracetamol 500mg', amount: 15000000, quantity: 1000 },
        { product: 'Vitamin C 1000mg', amount: 12500000, quantity: 850 },
        { product: 'Amoxicillin 500mg', amount: 9800000, quantity: 650 },
        { product: 'Antasida Doen', amount: 7500000, quantity: 500 },
        { product: 'Asam Mefenamat 500mg', amount: 6250000, quantity: 420 }
      ],
      salesByCategory: [
        { category: 'Analgesic', amount: 28500000 },
        { category: 'Antibiotic', amount: 22750000 },
        { category: 'Vitamin', amount: 18500000 },
        { category: 'Supplement', amount: 15250000 },
        { category: 'Herbal', amount: 8750000 }
      ]
    },
    employees: {
      totalEmployees: 25,
      byDepartment: [
        { department: 'Sales', count: 8 },
        { department: 'Pharmacy', count: 6 },
        { department: 'Administration', count: 4 },
        { department: 'Warehouse', count: 5 },
        { department: 'Management', count: 2 }
      ],
      byRole: [
        { role: 'Pharmacist', count: 4 },
        { role: 'Cashier', count: 6 },
        { role: 'Admin Staff', count: 3 },
        { role: 'Warehouse Staff', count: 5 },
        { role: 'Manager', count: 2 },
        { role: 'Sales Representative', count: 5 }
      ],
      attendance: { present: 23, absent: 2, late: 3 }
    },
    schedule: {
      appointmentsToday: 15,
      upcomingAppointments: [
        { patient: 'Budi Santoso', time: '10:00', service: 'Konsultasi Umum' },
        { patient: 'Siti Rahayu', time: '10:30', service: 'Pengambilan Obat' },
        { patient: 'Ahmad Hidayat', time: '11:00', service: 'Konsultasi Khusus' },
        { patient: 'Rina Wijaya', time: '11:30', service: 'Cek Tekanan Darah' },
        { patient: 'Doni Kurniawan', time: '13:00', service: 'Konsultasi Umum' }
      ],
      pharmacistOnDuty: [
        { name: 'Rizky Pratama', shift: 'Pagi (08:00-14:00)' },
        { name: 'Dewi Sartika', shift: 'Siang (14:00-20:00)' },
        { name: 'Fajar Ramadhan', shift: 'Malam (20:00-08:00)' }
      ]
    }
  };
  
  if (module && mockData[module]) {
    return {
      success: true,
      data: mockData[module]
    };
  }
  
  return {
    success: true,
    data: mockData
  };
};

// Main endpoint for BI dashboard with sequelize adapter
app.get('/api/dashboard/integrated', async (req, res) => {
  // Authenticate request
  const user = authenticateRequest(req);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Autentikasi diperlukan'
    });
  }
  
  const { module } = req.query;
  const tenantId = user.tenant_id;
  
  try {
    // Check if we have a functional adapter
    if (dashboardAdapter && typeof dashboardAdapter.getIntegratedDashboardData === 'function') {
      // Add DB query timing
      const startTime = Date.now();
      let success = false;
      
      try {
        // Get data from adapter
        const adapterData = await dashboardAdapter.getIntegratedDashboardData(tenantId, module);
        success = true;
        
        // Log the metrics
        const duration = Date.now() - startTime;
        metrics.databaseQueryDurationMs.observe({ 
          service: serviceName, 
          operation: 'bi_dashboard_adapter', 
          success: 'true' 
        }, duration);
        
        if (adapterData) {
          return res.status(200).json({
            success: true,
            data: adapterData
          });
        }
      } catch (error) {
        logger.error('Error getting data from BI Dashboard Adapter:', error.message);
        
        // Log failed metrics
        const duration = Date.now() - startTime;
        metrics.databaseQueryDurationMs.observe({ 
          service: serviceName, 
          operation: 'bi_dashboard_adapter', 
          success: 'false' 
        }, duration);
      }
    }
    
    // Fallback to mock data
    logger.warn('Falling back to mock data for BI Dashboard');
    const mockData = getMockDashboardData(module);
    res.status(200).json(mockData);
  } catch (error) {
    logger.error('Error in BI Dashboard endpoint:', error.message);
    
    // Error resilience - always return at least the mock data
    const mockData = getMockDashboardData(module);
    res.status(200).json(mockData);
  }
});

// UI Configuration endpoint - provides UI customization info
app.get('/api/dashboard/ui-config', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      colorScheme,
      layout: {
        useFarmanesiaOrnaments: true,
        headerAnimation: true,
        cardBasedLayout: true,
        borderColor: 'border-red-100',
        backgroundWhite: true,
        shadowSm: true
      },
      navigation: {
        horizontal: true,
        activePage: {
          gradient: true,
          from: 'red-600',
          to: 'orange-500'
        },
        hoverEffect: {
          background: 'bg-red-50',
          text: 'text-red-600'
        }
      }
    }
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
