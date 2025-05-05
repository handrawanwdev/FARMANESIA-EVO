const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { createServiceLogger } = require('../../../monitoring');
const logger = createServiceLogger('schedules-service');
const { Employee, EmployeeSchedule, sequelize } = require('../models');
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

// GET all employees
router.get('/', 
  extractTenantId,
  [
    query('search').optional().isString(),
    query('role').optional().isIn(['PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF']),
    query('status').optional().isIn(['active', 'inactive', 'on_leave']),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('offset').optional().isInt({ min: 0 }).toInt()
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { search, role, status, limit = 50, offset = 0 } = req.query;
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
      
      if (role) {
        whereConditions.role = role;
      }
      
      if (status) {
        whereConditions.status = status;
      }
      
      // Execute query
      const { count, rows } = await Employee.findAndCountAll({
        where: whereConditions,
        limit,
        offset,
        order: [['name', 'ASC']],
        include: [
          {
            model: EmployeeSchedule,
            as: 'schedules',
            required: false,
            limit: 7,
            order: [['date', 'DESC']]
          }
        ],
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
      logger.error('Error fetching employees:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data karyawan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET employee by ID
router.get('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID karyawan harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      const employee = await Employee.findOne({
        where: {
          id,
          tenant_id: tenantId
        },
        include: [
          {
            model: EmployeeSchedule,
            as: 'schedules',
            required: false,
            limit: 30,
            order: [['date', 'DESC']]
          }
        ]
      });
      
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Karyawan tidak ditemukan'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: employee
      });
    } catch (error) {
      logger.error(`Error fetching employee ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data karyawan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST create new employee
router.post('/',
  extractTenantId,
  [
    body('name').notEmpty().withMessage('Nama karyawan wajib diisi').trim(),
    body('role').isIn(['PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF']).withMessage('Peran tidak valid'),
    body('phone').notEmpty().withMessage('Nomor telepon wajib diisi').trim(),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Format email tidak valid').trim(),
    body('address').optional().trim(),
    body('user_id').optional().isInt(),
    body('status').optional().isIn(['active', 'inactive', 'on_leave']).withMessage('Status tidak valid')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { tenantId } = req;
      const { name, role, phone, email, address, user_id, status } = req.body;
      
      // Check if employee with same phone already exists
      const existingEmployee = await Employee.findOne({
        where: {
          tenant_id: tenantId,
          phone
        }
      });
      
      if (existingEmployee) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Karyawan dengan nomor telepon tersebut sudah terdaftar'
        });
      }
      
      // Create employee
      const employee = await Employee.create({
        tenant_id: tenantId,
        name,
        role,
        phone,
        email,
        address,
        user_id,
        status: status || 'active'
      }, { transaction });
      
      await transaction.commit();
      
      return res.status(201).json({
        success: true,
        message: 'Karyawan berhasil ditambahkan',
        data: employee
      });
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating employee:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menambahkan karyawan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// PUT update employee
router.put('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID karyawan harus berupa angka'),
    body('name').notEmpty().withMessage('Nama karyawan wajib diisi').trim(),
    body('role').isIn(['PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF']).withMessage('Peran tidak valid'),
    body('phone').notEmpty().withMessage('Nomor telepon wajib diisi').trim(),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Format email tidak valid').trim(),
    body('address').optional().trim(),
    body('user_id').optional().isInt(),
    body('status').optional().isIn(['active', 'inactive', 'on_leave']).withMessage('Status tidak valid')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { name, role, phone, email, address, user_id, status } = req.body;
      
      // Check if employee exists
      const employee = await Employee.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!employee) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Karyawan tidak ditemukan'
        });
      }
      
      // Check if phone number is taken by another employee
      if (phone !== employee.phone) {
        const existingEmployee = await Employee.findOne({
          where: {
            tenant_id: tenantId,
            phone,
            id: { [Op.ne]: id }
          }
        });
        
        if (existingEmployee) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Nomor telepon tersebut sudah digunakan oleh karyawan lain'
          });
        }
      }
      
      // Update employee
      await employee.update({
        name,
        role,
        phone,
        email,
        address,
        user_id,
        status: status || employee.status
      }, { transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Karyawan berhasil diperbarui',
        data: employee
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error updating employee ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memperbarui karyawan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// DELETE employee
router.delete('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID karyawan harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      // Check if employee exists
      const employee = await Employee.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!employee) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Karyawan tidak ditemukan'
        });
      }
      
      // Check if employee has any schedules
      const schedulesCount = await EmployeeSchedule.count({
        where: {
          employee_id: id
        }
      });
      
      if (schedulesCount > 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Karyawan tidak dapat dihapus karena memiliki jadwal. Hapus jadwal terlebih dahulu atau ubah status karyawan menjadi tidak aktif.'
        });
      }
      
      // Delete employee
      await employee.destroy({ transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Karyawan berhasil dihapus'
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error deleting employee ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menghapus karyawan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

module.exports = router;
