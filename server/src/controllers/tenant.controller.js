/**
 * Controller untuk mengelola tenant
 */

const tenantService = require('../services/tenant.service');

/**
 * Membuat tenant baru
 */
const createTenant = async (req, res) => {
  try {
    const tenantData = req.body;
    
    // Validasi data
    if (!tenantData.name || !tenantData.slug) {
      return res.status(400).json({
        status: 'error',
        message: 'Name and slug are required'
      });
    }
    
    // Cek apakah slug sudah digunakan
    const existingTenant = await tenantService.getTenantBySlug(tenantData.slug);
    if (existingTenant) {
      return res.status(400).json({
        status: 'error',
        message: 'Slug is already in use'
      });
    }
    
    const tenant = await tenantService.createTenant(tenantData);
    
    return res.status(201).json({
      status: 'success',
      data: tenant
    });
  } catch (error) {
    console.error('Error in createTenant controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Mendapatkan semua tenant
 */
const getAllTenants = async (req, res) => {
  try {
    const tenants = await tenantService.getAllTenants();
    
    return res.status(200).json({
      status: 'success',
      data: tenants
    });
  } catch (error) {
    console.error('Error in getAllTenants controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Mendapatkan tenant berdasarkan ID
 */
const getTenantById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const tenant = await tenantService.getTenantById(id);
    
    if (!tenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }
    
    return res.status(200).json({
      status: 'success',
      data: tenant
    });
  } catch (error) {
    console.error('Error in getTenantById controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Update tenant
 */
const updateTenant = async (req, res) => {
  try {
    const { id } = req.params;
    const tenantData = req.body;
    
    // Cek apakah tenant exists
    const existingTenant = await tenantService.getTenantById(id);
    if (!existingTenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }
    
    // Jika slug diubah, pastikan tidak konflik dengan tenant lain
    if (tenantData.slug && tenantData.slug !== existingTenant.slug) {
      const tenantWithSlug = await tenantService.getTenantBySlug(tenantData.slug);
      if (tenantWithSlug) {
        return res.status(400).json({
          status: 'error',
          message: 'Slug is already in use'
        });
      }
    }
    
    const updatedTenant = await tenantService.updateTenant(id, tenantData);
    
    return res.status(200).json({
      status: 'success',
      data: updatedTenant
    });
  } catch (error) {
    console.error('Error in updateTenant controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

/**
 * Deactivate tenant (soft delete)
 */
const deactivateTenant = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Cek apakah tenant exists
    const existingTenant = await tenantService.getTenantById(id);
    if (!existingTenant) {
      return res.status(404).json({
        status: 'error',
        message: 'Tenant not found'
      });
    }
    
    const deactivatedTenant = await tenantService.deactivateTenant(id);
    
    return res.status(200).json({
      status: 'success',
      data: deactivatedTenant,
      message: 'Tenant has been deactivated'
    });
  } catch (error) {
    console.error('Error in deactivateTenant controller:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
};

module.exports = {
  createTenant,
  getAllTenants,
  getTenantById,
  updateTenant,
  deactivateTenant
};
