const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { createServiceLogger } = require('../../../monitoring');
const logger = createServiceLogger('schedules-service');
const { Service, sequelize } = require('../models');
const { Op } = require('sequelize');

// Error handler middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// Extract tenant ID from headers
const extractTenantId = (req, res, next) => {
  const tenantId = req.headers['x-tenant-id'] || 1; // Default to 1 if not provided
  req.tenantId = parseInt(tenantId);
  next();
};

// GET all services
router.get('/', 
  extractTenantId,
  [
    query('search').optional().isString(),
    query('is_active').optional().isBoolean(),
    query('required_role').optional().isIn(['PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF', 'ANY']),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('offset').optional().isInt({ min: 0 }).toInt()
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { search, is_active, required_role, limit = 50, offset = 0 } = req.query;
      const { tenantId } = req;
      
      // Build query conditions
      const whereConditions = { tenant_id: tenantId };
      
      if (search) {
        whereConditions[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }
      
      if (is_active !== undefined) {
        whereConditions.is_active = is_active === 'true';
      }
      
      if (required_role) {
        whereConditions.required_role = required_role;
      }
      
      // Execute query
      const { count, rows } = await Service.findAndCountAll({
        where: whereConditions,
        limit,
        offset,
        order: [['name', 'ASC']]
      });
      
      return res.status(200).json({
        success: true,
        data: rows,
        meta: {
          total: count,
          limit,
          offset
        }
      });
    } catch (error) {
      logger.error('Error fetching services:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data layanan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET service by ID
router.get('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID layanan harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      const service = await Service.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!service) {
        return res.status(404).json({
          success: false,
          message: 'Layanan tidak ditemukan'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: service
      });
    } catch (error) {
      logger.error(`Error fetching service ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data layanan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST create new service
router.post('/',
  extractTenantId,
  [
    body('name').notEmpty().withMessage('Nama layanan wajib diisi').trim(),
    body('description').optional().trim(),
    body('duration').optional().isInt({ min: 5 }).withMessage('Durasi minimal 5 menit'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Harga minimal 0'),
    body('required_role').optional().isIn(['PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF', 'ANY']),
    body('is_active').optional().isBoolean()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { tenantId } = req;
      const { name, description, duration, price, required_role, is_active } = req.body;
      
      // Check if service with same name already exists
      const existingService = await Service.findOne({
        where: {
          tenant_id: tenantId,
          name
        }
      });
      
      if (existingService) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Layanan dengan nama tersebut sudah ada'
        });
      }
      
      // Create service
      const service = await Service.create({
        tenant_id: tenantId,
        name,
        description,
        duration: duration || 30,
        price,
        required_role: required_role || 'ANY',
        is_active: is_active === undefined ? true : is_active
      }, { transaction });
      
      await transaction.commit();
      
      return res.status(201).json({
        success: true,
        message: 'Layanan berhasil ditambahkan',
        data: service
      });
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating service:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menambahkan layanan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// PUT update service
router.put('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID layanan harus berupa angka'),
    body('name').notEmpty().withMessage('Nama layanan wajib diisi').trim(),
    body('description').optional().trim(),
    body('duration').optional().isInt({ min: 5 }).withMessage('Durasi minimal 5 menit'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Harga minimal 0'),
    body('required_role').optional().isIn(['PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF', 'ANY']),
    body('is_active').optional().isBoolean()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { name, description, duration, price, required_role, is_active } = req.body;
      
      // Check if service exists
      const service = await Service.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!service) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Layanan tidak ditemukan'
        });
      }
      
      // Check if name is taken by another service
      if (name !== service.name) {
        const existingService = await Service.findOne({
          where: {
            tenant_id: tenantId,
            name,
            id: { [Op.ne]: id }
          }
        });
        
        if (existingService) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Nama layanan tersebut sudah digunakan'
          });
        }
      }
      
      // Update service
      await service.update({
        name,
        description,
        duration: duration || service.duration,
        price: price === undefined ? service.price : price,
        required_role: required_role || service.required_role,
        is_active: is_active === undefined ? service.is_active : is_active
      }, { transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Layanan berhasil diperbarui',
        data: service
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error updating service ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memperbarui layanan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// DELETE service
router.delete('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID layanan harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      // Check if service exists
      const service = await Service.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!service) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Layanan tidak ditemukan'
        });
      }
      
      // Check if service has any appointments
      const appointmentCount = await service.countAppointments();
      
      if (appointmentCount > 0) {
        // Set service as inactive instead of deleting
        await service.update({
          is_active: false
        }, { transaction });
        
        await transaction.commit();
        
        return res.status(200).json({
          success: true,
          message: 'Layanan tidak dapat dihapus karena memiliki janji temu. Layanan telah dinonaktifkan.'
        });
      }
      
      // Delete service
      await service.destroy({ transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Layanan berhasil dihapus'
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error deleting service ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menghapus layanan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

module.exports = router;
