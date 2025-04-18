/**
 * Service untuk mengelola tenant
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Membuat tenant baru
 */
const createTenant = async (tenantData) => {
  try {
    const tenant = await prisma.tenant.create({
      data: tenantData
    });
    return tenant;
  } catch (error) {
    console.error('Error creating tenant:', error);
    throw error;
  }
};

/**
 * Mendapatkan tenant berdasarkan slug
 */
const getTenantBySlug = async (slug) => {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { slug }
    });
    return tenant;
  } catch (error) {
    console.error('Error getting tenant by slug:', error);
    throw error;
  }
};

/**
 * Mendapatkan tenant berdasarkan ID
 */
const getTenantById = async (id) => {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id }
    });
    return tenant;
  } catch (error) {
    console.error('Error getting tenant by id:', error);
    throw error;
  }
};

/**
 * Mendapatkan semua tenant
 */
const getAllTenants = async () => {
  try {
    const tenants = await prisma.tenant.findMany({
      orderBy: { name: 'asc' }
    });
    return tenants;
  } catch (error) {
    console.error('Error getting all tenants:', error);
    throw error;
  }
};

/**
 * Update tenant
 */
const updateTenant = async (id, tenantData) => {
  try {
    const tenant = await prisma.tenant.update({
      where: { id },
      data: tenantData
    });
    return tenant;
  } catch (error) {
    console.error('Error updating tenant:', error);
    throw error;
  }
};

/**
 * Menghapus tenant (soft delete dengan meng-update active = false)
 */
const deactivateTenant = async (id) => {
  try {
    const tenant = await prisma.tenant.update({
      where: { id },
      data: { active: false }
    });
    return tenant;
  } catch (error) {
    console.error('Error deactivating tenant:', error);
    throw error;
  }
};

module.exports = {
  createTenant,
  getTenantBySlug,
  getTenantById,
  getAllTenants,
  updateTenant,
  deactivateTenant
};
