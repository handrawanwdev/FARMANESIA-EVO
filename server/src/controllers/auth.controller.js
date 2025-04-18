/**
 * Controller untuk autentikasi
 */

const authService = require('../services/auth.service');

/**
 * Login user
 */
const login = async (req, res) => {
  try {
    const { username, password, tenantId } = req.body;
    
    // Validasi input
    if (!username || !password || !tenantId) {
      return res.status(400).json({
        status: 'error',
        message: 'Username, password, and tenant ID are required'
      });
    }
    
    const authResult = await authService.loginUser(username, password, tenantId);
    
    return res.status(200).json({
      status: 'success',
      data: {
        user: authResult.user,
        token: authResult.token,
        redirectUrl: authResult.redirectUrl
      }
    });
  } catch (error) {
    console.error('Error in login controller:', error);
    
    if (error.message === 'Invalid credentials') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid username or password'
      });
    }
    
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Register user baru
 */
const register = async (req, res) => {
  try {
    const userData = req.body;
    const { tenantId } = req;
    
    // Validasi input
    if (!userData.username || !userData.password || !userData.name || !userData.role) {
      return res.status(400).json({
        status: 'error',
        message: 'Username, password, name, and role are required'
      });
    }
    
    // Hanya ADMIN dan MANAGER yang bisa mendaftarkan user baru
    if (req.user && !['ADMIN', 'MANAGER'].includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to register new users'
      });
    }
    
    const user = await authService.registerUser(userData, tenantId);
    
    return res.status(201).json({
      status: 'success',
      data: user
    });
  } catch (error) {
    console.error('Error in register controller:', error);
    
    if (error.code === 'P2002') {
      return res.status(400).json({
        status: 'error',
        message: 'Username is already taken in this tenant'
      });
    }
    
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Mendapatkan profil user yang sedang login
 */
const getProfile = async (req, res) => {
  try {
    // User di-set oleh auth middleware
    const { user } = req;
    
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Unauthorized'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      data: user
    });
  } catch (error) {
    console.error('Error in getProfile controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  login,
  register,
  getProfile
};
