const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { createServiceLogger } = require('../../../monitoring');
const logger = createServiceLogger('customers-service');
const { Customer, CustomerNote, Segment, CustomerSegment, sequelize } = require('../models');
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

// GET all customers
router.get('/', 
  extractTenantId,
  [
    query('search').optional().isString(),
    query('segment').optional().isInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('offset').optional().isInt({ min: 0 }).toInt()
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { search, segment, limit = 50, offset = 0 } = req.query;
      const { tenantId } = req;
      
      // Build query conditions
      const whereConditions = { tenant_id: tenantId };
      
      if (search) {
        whereConditions[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { phone: { [Op.iLike]: `%${search}%` } }
        ];
      }
      
      // Handle segment filtering
      let include = [];
      if (segment) {
        include.push({
          model: Segment,
          as: 'segments',
          where: { id: segment },
          through: { attributes: [] }
        });
      } else {
        include.push({
          model: Segment,
          as: 'segments',
          through: { attributes: [] }
        });
      }
      
      // Execute query
      const { count, rows } = await Customer.findAndCountAll({
        where: whereConditions,
        include,
        limit,
        offset,
        distinct: true,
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
      logger.error('Error fetching customers:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data pelanggan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET customer by ID
router.get('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID pelanggan harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      const customer = await Customer.findOne({
        where: {
          id,
          tenant_id: tenantId
        },
        include: [
          {
            model: Segment,
            as: 'segments',
            through: { attributes: [] }
          },
          {
            model: CustomerNote,
            as: 'notes',
            limit: 10,
            order: [['created_at', 'DESC']]
          }
        ]
      });
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Pelanggan tidak ditemukan'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: customer
      });
    } catch (error) {
      logger.error(`Error fetching customer ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data pelanggan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST create new customer
router.post('/',
  extractTenantId,
  [
    body('name').notEmpty().withMessage('Nama pelanggan wajib diisi').trim(),
    body('phone').notEmpty().withMessage('Nomor telepon wajib diisi').trim(),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Format email tidak valid').trim(),
    body('address').optional().trim(),
    body('birth_date').optional({ checkFalsy: true }).isDate().withMessage('Format tanggal lahir tidak valid'),
    body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Jenis kelamin tidak valid'),
    body('notes').optional().trim(),
    body('credit_limit').optional().isFloat({ min: 0 }).withMessage('Batas kredit minimal 0'),
    body('segments').optional().isArray()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { tenantId } = req;
      const { name, phone, email, address, birth_date, gender, notes, credit_limit, segments } = req.body;
      
      // Check if customer with same phone already exists
      const existingCustomer = await Customer.findOne({
        where: {
          tenant_id: tenantId,
          phone
        }
      });
      
      if (existingCustomer) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Pelanggan dengan nomor telepon tersebut sudah terdaftar'
        });
      }
      
      // Create customer
      const customer = await Customer.create({
        tenant_id: tenantId,
        name,
        phone,
        email,
        address,
        birth_date,
        gender,
        notes,
        credit_limit
      }, { transaction });
      
      // Add customer to segments if provided
      if (segments && segments.length > 0) {
        const validSegments = await Segment.findAll({
          where: {
            id: { [Op.in]: segments },
            tenant_id: tenantId
          }
        });
        
        if (validSegments.length > 0) {
          await customer.setSegments(validSegments, { transaction });
        }
      }
      
      await transaction.commit();
      
      // Fetch customer with segments to return in response
      const createdCustomer = await Customer.findByPk(customer.id, {
        include: [
          {
            model: Segment,
            as: 'segments',
            through: { attributes: [] }
          }
        ]
      });
      
      return res.status(201).json({
        success: true,
        message: 'Pelanggan berhasil ditambahkan',
        data: createdCustomer
      });
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating customer:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menambahkan pelanggan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// PUT update customer
router.put('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID pelanggan harus berupa angka'),
    body('name').notEmpty().withMessage('Nama pelanggan wajib diisi').trim(),
    body('phone').notEmpty().withMessage('Nomor telepon wajib diisi').trim(),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Format email tidak valid').trim(),
    body('address').optional().trim(),
    body('birth_date').optional({ checkFalsy: true }).isDate().withMessage('Format tanggal lahir tidak valid'),
    body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Jenis kelamin tidak valid'),
    body('notes').optional().trim(),
    body('credit_limit').optional().isFloat({ min: 0 }).withMessage('Batas kredit minimal 0'),
    body('segments').optional().isArray()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { name, phone, email, address, birth_date, gender, notes, credit_limit, segments } = req.body;
      
      // Check if customer exists
      const customer = await Customer.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!customer) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Pelanggan tidak ditemukan'
        });
      }
      
      // Check if phone number is taken by another customer
      if (phone !== customer.phone) {
        const existingCustomer = await Customer.findOne({
          where: {
            tenant_id: tenantId,
            phone,
            id: { [Op.ne]: id }
          }
        });
        
        if (existingCustomer) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Nomor telepon tersebut sudah digunakan oleh pelanggan lain'
          });
        }
      }
      
      // Update customer
      await customer.update({
        name,
        phone,
        email,
        address,
        birth_date,
        gender,
        notes,
        credit_limit
      }, { transaction });
      
      // Update segments if provided
      if (segments !== undefined) {
        const validSegments = segments.length > 0 
          ? await Segment.findAll({
              where: {
                id: { [Op.in]: segments },
                tenant_id: tenantId
              }
            }) 
          : [];
        
        await customer.setSegments(validSegments, { transaction });
      }
      
      await transaction.commit();
      
      // Fetch updated customer with segments
      const updatedCustomer = await Customer.findByPk(customer.id, {
        include: [
          {
            model: Segment,
            as: 'segments',
            through: { attributes: [] }
          }
        ]
      });
      
      return res.status(200).json({
        success: true,
        message: 'Pelanggan berhasil diperbarui',
        data: updatedCustomer
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error updating customer ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memperbarui pelanggan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// DELETE customer
router.delete('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID pelanggan harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      // Check if customer exists
      const customer = await Customer.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!customer) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Pelanggan tidak ditemukan'
        });
      }
      
      // Delete customer segments first
      await CustomerSegment.destroy({
        where: {
          customer_id: id
        },
        transaction
      });
      
      // Delete customer notes
      await CustomerNote.destroy({
        where: {
          customer_id: id
        },
        transaction
      });
      
      // Delete customer
      await customer.destroy({ transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Pelanggan berhasil dihapus'
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error deleting customer ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menghapus pelanggan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST add note to customer
router.post('/:id/notes',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID pelanggan harus berupa angka'),
    body('note').notEmpty().withMessage('Catatan wajib diisi').trim(),
    body('user_id').isInt().withMessage('ID pengguna harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { note, user_id } = req.body;
      
      // Check if customer exists
      const customer = await Customer.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Pelanggan tidak ditemukan'
        });
      }
      
      // Create note
      const customerNote = await CustomerNote.create({
        customer_id: id,
        user_id,
        note
      });
      
      return res.status(201).json({
        success: true,
        message: 'Catatan berhasil ditambahkan',
        data: customerNote
      });
    } catch (error) {
      logger.error(`Error adding note to customer ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menambahkan catatan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET customer notes
router.get('/:id/notes',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID pelanggan harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      // Check if customer exists
      const customer = await Customer.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: 'Pelanggan tidak ditemukan'
        });
      }
      
      // Get notes
      const notes = await CustomerNote.findAll({
        where: {
          customer_id: id
        },
        order: [['created_at', 'DESC']]
      });
      
      return res.status(200).json({
        success: true,
        data: notes
      });
    } catch (error) {
      logger.error(`Error fetching notes for customer ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil catatan pelanggan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

module.exports = router;
