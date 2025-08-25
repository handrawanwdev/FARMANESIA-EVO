/**
 * Service untuk autentikasi
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = new PrismaClient();

// Secret key untuk JWT dari environment variable
const JWT_SECRET = process.env.JWT_SECRET || 'farmanesia-secret-key';

/**
 * Register user baru
 */
const registerUser = async (userData, tenantId) => {
  try {
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    // Buat user baru dengan tenant ID
    const user = await prisma.user.create({
      data: {
        username: userData.username,
        password: hashedPassword,
        name: userData.name,
        role: userData.role,
        tenantId
      }
    });
    
    // Jangan kirim password
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};

/**
 * Login user
 * Perhatikan bahwa kita harus mencari user berdasarkan username DAN tenantId
 */
const loginUser = async (username, password, tenantId) => {
  try {
    // Cari user dengan username dan tenantId
    const user = await prisma.user.findUnique({
      where: {
        username_tenantId: {
          username,
          tenantId
        }
      },
      include: {
        tenant: true
      }
    });
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }
    
    // Buat JWT token dengan user info dan tenant info
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        role: user.role,
        tenantId: user.tenantId,
        tenantSlug: user.tenant?.slug
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Determine redirect URL based on role
    let redirectUrl = '/dashboard'; // Default
    
    switch (user.role) {
      case 'ADMIN':
        redirectUrl = '/admins/dashboard';
        break;
      case 'MANAGER':
        redirectUrl = '/partner-admin/dashboard';
        break;
      case 'PHARMACIST':
        redirectUrl = '/inventory';
        break;
      case 'CASHIER':
        redirectUrl = '/pos/kasir';
        break;
      default:
        redirectUrl = '/dashboard';
    }
    
    // Jangan kirim password
    const { password: _, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      token,
      redirectUrl
    };
  } catch (error) {
    console.error('Error logging in user:', error);
    throw error;
  }
};

/**
 * Verifikasi token JWT
 */
const verifyToken = async (token) => {
  try {
    if (!token) {
      throw new Error('No token provided');
    }
    
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Cek apakah user masih ada di database
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        tenant: true
      }
    });
    
    if (!user) {
      throw new Error('User not found');
    }
    
    // Jangan kirim password
    const { password, ...userWithoutPassword } = user;
    
    return {
      ...decoded,
      user: userWithoutPassword
    };
  } catch (error) {
    console.error('Error verifying token:', error);
    throw error;
  }
};

module.exports = {
  registerUser,
  loginUser,
  verifyToken
};
