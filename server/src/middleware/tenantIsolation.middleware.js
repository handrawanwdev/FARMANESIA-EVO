/**
 * Middleware untuk isolasi tenant
 * Memastikan data hanya dapat diakses oleh tenant yang bersangkutan
 */

const tenantIsolation = async (req, res, next) => {
  try {
    // Tenant ID bisa didapatkan dari:
    // 1. Header khusus
    // 2. Query parameter
    // 3. JWT token (jika sudah login)
    const tenantId = req.headers['x-tenant-id'] || req.query.tenantId;
    
    // Untuk request yang tidak memerlukan tenant (misal: login, register) 
    // bisa bypass dengan mengatur path pada route
    if (!tenantId && !req.bypassTenantCheck) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Tenant ID is required' 
      });
    }
    
    // Tambahkan tenantId ke request untuk digunakan di controllers
    req.tenantId = tenantId;
    next();
  } catch (error) {
    console.error('Tenant isolation error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = { tenantIsolation };
