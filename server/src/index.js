require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const app = express();

// Middleware diimport dari file terpisah
const { authMiddleware, checkRole } = require('./middleware/auth.middleware');
const { tenantIsolation } = require('./middleware/tenantIsolation.middleware');

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Tenant Isolation Middleware untuk semua routes kecuali yang di-bypass
app.use((req, res, next) => {
  // Bypass tenant isolation untuk routes tertentu
  const bypassPaths = [
    '/api/auth/login',  // Login tidak perlu tenant isolation
    '/api/tenants'      // Tenant management API tidak perlu tenant isolation
  ];
  
  // Cek apakah path saat ini perlu di-bypass
  const shouldBypass = bypassPaths.some(path => req.path.startsWith(path));
  
  if (shouldBypass) {
    req.bypassTenantCheck = true;
  }
  
  next();
});

// Apply tenant isolation middleware
app.use(tenantIsolation);

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'FARMAX Backend API - Multi-Tenant' });
});

// Import routes
try {
  // Import existing routes jika ada
  const productRoutes = require('./routes/productRoutes');
  app.use('/api/products', authMiddleware, productRoutes);
  
  const authRoutes = require('./routes/authRoutes');
  app.use('/api/auth', authRoutes);
  
  const transactionRoutes = require('./routes/transactionRoutes');
  app.use('/api/transactions', authMiddleware, transactionRoutes);
} catch (error) {
  console.log('Some routes not found, skipping...', error.message);
}

// Tenant routes - baru
const tenantRoutes = require('./routes/tenant.routes');
app.use('/api/tenants', tenantRoutes);

// Subscription & Billing routes
const subscriptionRoutes = require('./routes/subscription.routes');
app.use('/api/billing', subscriptionRoutes);

// Finance routes
const financeRoutes = require('./routes/finance.routes');
app.use('/api/finance', financeRoutes);

// Admin route example menggunakan middleware baru
app.get('/api/admin', authMiddleware, checkRole(['ADMIN']), (req, res) => {
  res.json({ 
    message: 'Admin dashboard', 
    tenant: req.user.tenant,
    user: req.user
  });
});

// Tenant info route
app.get('/api/tenant-info', authMiddleware, (req, res) => {
  res.json({
    tenant: req.user.tenant,
    user: {
      name: req.user.name,
      role: req.user.role,
      username: req.user.username
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
