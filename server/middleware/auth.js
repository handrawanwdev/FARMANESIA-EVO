const jwt = require('jsonwebtoken');

/**
 * Middleware untuk memeriksa otentikasi pengguna via JWT
 * Digunakan untuk melindungi endpoint API yang memerlukan otentikasi
 */
function authMiddleware(req, res, next) {
  // Ambil token dari header Authorization
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Tidak ada token otentikasi. Akses ditolak.'
    });
  }
  
  // Ekstrak token dari header (format: "Bearer TOKEN")
  const token = authHeader.split(' ')[1];
  
  try {
    // Verifikasi token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'farmanesia-jwt-secret');
    
    // Tambahkan informasi user ke request object
    req.user = {
      id: decoded.id,
      username: decoded.username,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
      branchId: decoded.branchId
    };
    
    next();
  } catch (error) {
    console.error('Error verifikasi token JWT:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token kadaluarsa. Silakan login kembali.',
        tokenExpired: true
      });
    }
    
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid. Akses ditolak.'
    });
  }
}

/**
 * Middleware untuk memeriksa peran pengguna
 * @param {string[]} allowedRoles Array peran yang diizinkan
 * @returns {Function} Middleware
 */
function roleCheck(allowedRoles) {
  return (req, res, next) => {
    // Memastikan middleware auth telah berjalan terlebih dahulu
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Tidak ada informasi pengguna. Akses ditolak.'
      });
    }
    
    // Memeriksa apakah peran pengguna ada dalam daftar yang diizinkan
    if (allowedRoles.includes(req.user.role)) {
      return next();
    }
    
    return res.status(403).json({
      success: false,
      message: 'Anda tidak memiliki izin untuk akses ini.'
    });
  };
}

/**
 * Middleware untuk memeriksa cabang pengguna
 * Digunakan untuk membatasi akses data hanya untuk cabang tertentu
 * @param {boolean} allowHeadOffice Apakah kantor pusat diperbolehkan akses ke semua cabang
 * @returns {Function} Middleware
 */
function branchCheck(allowHeadOffice = true) {
  return (req, res, next) => {
    // Memastikan middleware auth telah berjalan terlebih dahulu
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Tidak ada informasi pengguna. Akses ditolak.'
      });
    }
    
    // Menambahkan filter branchId jika diperlukan
    // Jika user dari kantor pusat (head office) dan diizinkan melihat semua cabang,
    // maka tidak perlu filter tambahan
    if (allowHeadOffice && req.user.role === 'admin') {
      return next();
    }
    
    // Tambahkan branchId ke query params
    if (!req.query) req.query = {};
    req.query.branchId = req.user.branchId;
    
    next();
  };
}

module.exports = authMiddleware;
module.exports.roleCheck = roleCheck;
module.exports.branchCheck = branchCheck;
