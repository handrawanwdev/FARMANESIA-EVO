/**
 * Middleware untuk autentikasi
 */

const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Secret key untuk JWT dari environment variable
const JWT_SECRET = process.env.JWT_SECRET || 'farmanesia-secret-key';

/**
 * Middleware untuk verifikasi token JWT
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Ambil token dari header
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'No authentication token provided'
      });
    }
    
    try {
      // Verifikasi token
      const decoded = jwt.verify(token, JWT_SECRET);
      
      // Cek apakah user masih ada di database
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        include: { tenant: true }
      });
      
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'User not found'
        });
      }
      
      // Pastikan tenantId dari token sama dengan tenantId dari request
      // Kecuali untuk super admin yang mengakses API tenant management
      if (decoded.tenantId && req.tenantId && decoded.tenantId !== req.tenantId && user.role !== 'ADMIN') {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have access to this tenant'
        });
      }
      
      // Set tenantId dari token jika tidak ada di request
      if (!req.tenantId) {
        req.tenantId = decoded.tenantId;
      }
      
      // Jangan kirim password
      const { password, ...userWithoutPassword } = user;
      
      // Set user di request untuk digunakan di controller
      req.user = userWithoutPassword;
      
      next();
    } catch (error) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid or expired token'
      });
    }
  } catch (error) {
    console.error('Error in auth middleware:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Middleware untuk memeriksa role
 */
const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      const { user } = req;
      
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized'
        });
      }
      
      // Super Admin selalu dapat akses
      if (user.role === 'ADMIN') {
        return next();
      }
      
      // Cek apakah role user ada di allowed roles
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to access this resource'
        });
      }
      
      next();
    } catch (error) {
      console.error('Error in checkRole middleware:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Internal server error'
      });
    }
  };
};

module.exports = {
  authMiddleware,
  checkRole
};
