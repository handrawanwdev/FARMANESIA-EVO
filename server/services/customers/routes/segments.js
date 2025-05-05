const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { createServiceLogger } = require('../../../monitoring');
const logger = createServiceLogger('customers-service');
const { Segment, Customer, sequelize } = require('../models');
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

// GET all segments
router.get('/', 
  extractTenantId,
  [
    query('search').optional().isString(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('offset').optional().isInt({ min: 0 }).toInt()
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { search, limit = 50, offset = 0 } = req.query;
      const { tenantId } = req;
      
      // Build query conditions
      const whereConditions = { tenant_id: tenantId };
      
      if (search) {
        whereConditions[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }
      
      // Execute query
      const { count, rows } = await Segment.findAndCountAll({
        where: whereConditions,
        limit,
        offset,
        order: [['name', 'ASC']],
        include: [
          {
            model: Customer,
            as: 'customers',
            through: { attributes: [] },
            attributes: ['id'],
            required: false
          }
        ],
        distinct: true
      });
      
      // Calculate customer count for each segment
      const segments = rows.map(segment => {
        const plainSegment = segment.get({ plain: true });
        plainSegment.customer_count = plainSegment.customers ? plainSegment.customers.length : 0;
        delete plainSegment.customers; // Remove the customers array to save bandwidth
        return plainSegment;
      });
      
      return res.status(200).json({
        success: true,
        data: segments,
        meta: {
          total: count,
          limit,
          offset
        }
      });
    } catch (error) {
      logger.error('Error fetching segments:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data segmen',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET segment by ID
router.get('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID segmen harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      const segment = await Segment.findOne({
        where: {
          id,
          tenant_id: tenantId
        },
        include: [
          {
            model: Customer,
            as: 'customers',
            through: { attributes: [] },
            required: false
          }
        ]
      });
      
      if (!segment) {
        return res.status(404).json({
          success: false,
          message: 'Segmen tidak ditemukan'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: segment
      });
    } catch (error) {
      logger.error(`Error fetching segment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data segmen',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST create new segment
router.post('/',
  extractTenantId,
  [
    body('name').notEmpty().withMessage('Nama segmen wajib diisi').trim(),
    body('description').optional().trim(),
    body('criteria').optional().trim(),
    body('auto_assign').optional().isBoolean(),
    body('customer_ids').optional().isArray()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { tenantId } = req;
      const { name, description, criteria, auto_assign, customer_ids } = req.body;
      
      // Check if segment with same name already exists
      const existingSegment = await Segment.findOne({
        where: {
          tenant_id: tenantId,
          name
        }
      });
      
      if (existingSegment) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Segmen dengan nama tersebut sudah ada'
        });
      }
      
      // Create segment
      const segment = await Segment.create({
        tenant_id: tenantId,
        name,
        description,
        criteria,
        auto_assign: auto_assign || false
      }, { transaction });
      
      // Add customers to segment if provided
      if (customer_ids && customer_ids.length > 0) {
        const validCustomers = await Customer.findAll({
          where: {
            id: { [Op.in]: customer_ids },
            tenant_id: tenantId
          }
        });
        
        if (validCustomers.length > 0) {
          await segment.setCustomers(validCustomers, { transaction });
        }
      }
      
      await transaction.commit();
      
      // Fetch segment with customers to return in response
      const createdSegment = await Segment.findByPk(segment.id, {
        include: [
          {
            model: Customer,
            as: 'customers',
            through: { attributes: [] },
            attributes: ['id', 'name', 'phone', 'email'],
            required: false
          }
        ]
      });
      
      return res.status(201).json({
        success: true,
        message: 'Segmen berhasil ditambahkan',
        data: createdSegment
      });
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating segment:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menambahkan segmen',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// PUT update segment
router.put('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID segmen harus berupa angka'),
    body('name').notEmpty().withMessage('Nama segmen wajib diisi').trim(),
    body('description').optional().trim(),
    body('criteria').optional().trim(),
    body('auto_assign').optional().isBoolean(),
    body('customer_ids').optional().isArray()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { name, description, criteria, auto_assign, customer_ids } = req.body;
      
      // Check if segment exists
      const segment = await Segment.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!segment) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Segmen tidak ditemukan'
        });
      }
      
      // Check if name is taken by another segment
      if (name !== segment.name) {
        const existingSegment = await Segment.findOne({
          where: {
            tenant_id: tenantId,
            name,
            id: { [Op.ne]: id }
          }
        });
        
        if (existingSegment) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Nama segmen tersebut sudah digunakan'
          });
        }
      }
      
      // Update segment
      await segment.update({
        name,
        description,
        criteria,
        auto_assign: auto_assign || false
      }, { transaction });
      
      // Update customers if provided
      if (customer_ids !== undefined) {
        const validCustomers = customer_ids.length > 0 
          ? await Customer.findAll({
              where: {
                id: { [Op.in]: customer_ids },
                tenant_id: tenantId
              }
            }) 
          : [];
        
        await segment.setCustomers(validCustomers, { transaction });
      }
      
      await transaction.commit();
      
      // Fetch updated segment with customers
      const updatedSegment = await Segment.findByPk(segment.id, {
        include: [
          {
            model: Customer,
            as: 'customers',
            through: { attributes: [] },
            attributes: ['id', 'name', 'phone', 'email'],
            required: false
          }
        ]
      });
      
      return res.status(200).json({
        success: true,
        message: 'Segmen berhasil diperbarui',
        data: updatedSegment
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error updating segment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memperbarui segmen',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// DELETE segment
router.delete('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID segmen harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      // Check if segment exists
      const segment = await Segment.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!segment) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Segmen tidak ditemukan'
        });
      }
      
      // Remove all customers from segment
      await segment.setCustomers([], { transaction });
      
      // Delete segment
      await segment.destroy({ transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Segmen berhasil dihapus'
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error deleting segment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menghapus segmen',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET customers in segment
router.get('/:id/customers',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID segmen harus berupa angka'),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('offset').optional().isInt({ min: 0 }).toInt()
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { limit = 50, offset = 0 } = req.query;
      
      // Check if segment exists
      const segment = await Segment.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!segment) {
        return res.status(404).json({
          success: false,
          message: 'Segmen tidak ditemukan'
        });
      }
      
      // Get customers in segment
      const { count, rows } = await Customer.findAndCountAll({
        include: [
          {
            model: Segment,
            as: 'segments',
            where: { id },
            through: { attributes: [] }
          }
        ],
        limit,
        offset,
        order: [['name', 'ASC']],
        distinct: true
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
      logger.error(`Error fetching customers in segment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data pelanggan dalam segmen',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST add customers to segment
router.post('/:id/customers',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID segmen harus berupa angka'),
    body('customer_ids').isArray().withMessage('customer_ids harus berupa array')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { customer_ids } = req.body;
      
      // Check if segment exists
      const segment = await Segment.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!segment) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Segmen tidak ditemukan'
        });
      }
      
      // Get current customers in segment
      const currentCustomers = await segment.getCustomers();
      const currentCustomerIds = currentCustomers.map(c => c.id);
      
      // Find valid customers to add
      const customersToAdd = await Customer.findAll({
        where: {
          id: { [Op.in]: customer_ids },
          tenant_id: tenantId,
          id: { [Op.notIn]: currentCustomerIds }
        }
      });
      
      if (customersToAdd.length === 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Tidak ada pelanggan valid untuk ditambahkan'
        });
      }
      
      // Add customers to segment
      await segment.addCustomers(customersToAdd, { transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: `${customersToAdd.length} pelanggan berhasil ditambahkan ke segmen`,
        data: {
          added_count: customersToAdd.length,
          total_count: currentCustomerIds.length + customersToAdd.length
        }
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error adding customers to segment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menambahkan pelanggan ke segmen',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// DELETE remove customers from segment
router.delete('/:id/customers',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID segmen harus berupa angka'),
    body('customer_ids').isArray().withMessage('customer_ids harus berupa array')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { customer_ids } = req.body;
      
      // Check if segment exists
      const segment = await Segment.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!segment) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Segmen tidak ditemukan'
        });
      }
      
      // Find valid customers to remove
      const customersToRemove = await Customer.findAll({
        where: {
          id: { [Op.in]: customer_ids }
        },
        include: [
          {
            model: Segment,
            as: 'segments',
            where: { id },
            required: true
          }
        ]
      });
      
      if (customersToRemove.length === 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Tidak ada pelanggan valid untuk dihapus dari segmen'
        });
      }
      
      // Remove customers from segment
      await segment.removeCustomers(customersToRemove, { transaction });
      
      await transaction.commit();
      
      // Get remaining customer count
      const remainingCount = await segment.countCustomers();
      
      return res.status(200).json({
        success: true,
        message: `${customersToRemove.length} pelanggan berhasil dihapus dari segmen`,
        data: {
          removed_count: customersToRemove.length,
          remaining_count: remainingCount
        }
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error removing customers from segment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menghapus pelanggan dari segmen',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

module.exports = router;
