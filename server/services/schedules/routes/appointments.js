const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { createServiceLogger } = require('../../../monitoring');
const logger = createServiceLogger('schedules-service');
const { Employee, Service, Appointment, sequelize } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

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

// GET all appointments
router.get('/', 
  extractTenantId,
  [
    query('start_date').optional().isDate().withMessage('Format tanggal mulai tidak valid'),
    query('end_date').optional().isDate().withMessage('Format tanggal akhir tidak valid'),
    query('employee_id').optional().isInt(),
    query('customer_id').optional().isInt(),
    query('service_id').optional().isInt(),
    query('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('offset').optional().isInt({ min: 0 }).toInt()
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { start_date, end_date, employee_id, customer_id, service_id, status, limit = 50, offset = 0 } = req.query;
      const { tenantId } = req;
      
      // Set default date range if not provided
      const startDate = start_date ? moment(start_date).startOf('day').toDate() : moment().startOf('day').toDate();
      const endDate = end_date ? moment(end_date).endOf('day').toDate() : moment().add(30, 'days').endOf('day').toDate();
      
      // Build query conditions
      const whereConditions = { 
        tenant_id: tenantId,
        scheduled_date: {
          [Op.between]: [startDate, endDate]
        }
      };
      
      if (employee_id) {
        whereConditions.employee_id = employee_id;
      }
      
      if (customer_id) {
        whereConditions.customer_id = customer_id;
      }
      
      if (service_id) {
        whereConditions.service_id = service_id;
      }
      
      if (status) {
        whereConditions.status = status;
      }
      
      // Execute query
      const { count, rows } = await Appointment.findAndCountAll({
        where: whereConditions,
        limit,
        offset,
        order: [['scheduled_date', 'ASC']],
        include: [
          {
            model: Employee,
            as: 'employee',
            attributes: ['id', 'name', 'role']
          },
          {
            model: Service,
            as: 'service',
            attributes: ['id', 'name', 'duration', 'price']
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
          offset,
          start_date: startDate,
          end_date: endDate
        }
      });
    } catch (error) {
      logger.error('Error fetching appointments:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data janji temu',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET appointment by ID
router.get('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID janji temu harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      const appointment = await Appointment.findOne({
        where: {
          id,
          tenant_id: tenantId
        },
        include: [
          {
            model: Employee,
            as: 'employee',
            attributes: ['id', 'name', 'role', 'phone', 'email']
          },
          {
            model: Service,
            as: 'service',
            attributes: ['id', 'name', 'description', 'duration', 'price']
          }
        ]
      });
      
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Janji temu tidak ditemukan'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: appointment
      });
    } catch (error) {
      logger.error(`Error fetching appointment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data janji temu',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET appointments for a customer
router.get('/customer/:customerId',
  extractTenantId,
  [
    param('customerId').isInt().withMessage('ID pelanggan harus berupa angka'),
    query('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed'])
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { customerId } = req.params;
      const { status } = req.query;
      const { tenantId } = req;
      
      // Build query conditions
      const whereConditions = { 
        tenant_id: tenantId,
        customer_id: customerId
      };
      
      if (status) {
        whereConditions.status = status;
      }
      
      // Execute query
      const appointments = await Appointment.findAll({
        where: whereConditions,
        order: [['scheduled_date', 'DESC']],
        include: [
          {
            model: Employee,
            as: 'employee',
            attributes: ['id', 'name', 'role']
          },
          {
            model: Service,
            as: 'service',
            attributes: ['id', 'name', 'duration', 'price']
          }
        ]
      });
      
      return res.status(200).json({
        success: true,
        data: appointments
      });
    } catch (error) {
      logger.error(`Error fetching appointments for customer ${req.params.customerId}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data janji temu pelanggan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST create new appointment
router.post('/',
  extractTenantId,
  [
    body('customer_id').isInt().withMessage('ID pelanggan harus berupa angka'),
    body('employee_id').isInt().withMessage('ID karyawan harus berupa angka'),
    body('service_id').isInt().withMessage('ID layanan harus berupa angka'),
    body('scheduled_date').isISO8601().toDate().withMessage('Format tanggal dan waktu tidak valid'),
    body('duration').optional().isInt({ min: 5 }).withMessage('Durasi minimal 5 menit'),
    body('notes').optional().trim(),
    body('created_by').optional().isInt()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { tenantId } = req;
      const { customer_id, employee_id, service_id, scheduled_date, duration, notes, created_by } = req.body;
      
      // Check if employee exists and belongs to tenant
      const employee = await Employee.findOne({
        where: {
          id: employee_id,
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
      
      // Check if service exists and belongs to tenant
      const service = await Service.findOne({
        where: {
          id: service_id,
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
      
      // Check if service is active
      if (!service.is_active) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Layanan tidak aktif'
        });
      }
      
      // Check if employee has required role for service
      if (service.required_role !== 'ANY' && employee.role !== service.required_role) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `Layanan ini hanya dapat dilakukan oleh karyawan dengan peran ${service.required_role}`
        });
      }
      
      // Format scheduled date
      const appointmentDate = moment(scheduled_date);
      
      // Check if scheduled date is in the past
      if (appointmentDate.isBefore(moment())) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Tanggal dan waktu janji temu tidak dapat di masa lalu'
        });
      }
      
      // Calculate end time
      const appointmentDuration = duration || service.duration;
      const endTime = moment(appointmentDate).add(appointmentDuration, 'minutes').toDate();
      
      // Check for scheduling conflicts
      const conflictingAppointments = await Appointment.findAll({
        where: {
          employee_id,
          status: { [Op.in]: ['pending', 'confirmed'] },
          [Op.or]: [
            // New appointment starts during an existing appointment
            {
              scheduled_date: { [Op.lte]: appointmentDate.toDate() },
              [Op.and]: sequelize.literal(`(scheduled_date + (duration || ' minutes')::interval) > '${appointmentDate.format('YYYY-MM-DD HH:mm:ss')}'`)
            },
            // New appointment ends during an existing appointment
            {
              scheduled_date: { [Op.between]: [appointmentDate.toDate(), endTime] }
            }
          ]
        }
      });
      
      if (conflictingAppointments.length > 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Karyawan sudah memiliki janji temu pada waktu yang sama',
          conflicts: conflictingAppointments
        });
      }
      
      // Create appointment
      const appointment = await Appointment.create({
        tenant_id: tenantId,
        customer_id,
        employee_id,
        service_id,
        scheduled_date: appointmentDate.toDate(),
        duration: appointmentDuration,
        status: 'pending',
        notes,
        created_by
      }, { transaction });
      
      await transaction.commit();
      
      // Fetch appointment with related data
      const createdAppointment = await Appointment.findByPk(appointment.id, {
        include: [
          {
            model: Employee,
            as: 'employee',
            attributes: ['id', 'name', 'role']
          },
          {
            model: Service,
            as: 'service',
            attributes: ['id', 'name', 'duration', 'price']
          }
        ]
      });
      
      return res.status(201).json({
        success: true,
        message: 'Janji temu berhasil dibuat',
        data: createdAppointment
      });
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating appointment:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat membuat janji temu',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// PUT update appointment
router.put('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID janji temu harus berupa angka'),
    body('employee_id').optional().isInt().withMessage('ID karyawan harus berupa angka'),
    body('service_id').optional().isInt().withMessage('ID layanan harus berupa angka'),
    body('scheduled_date').optional().isISO8601().toDate().withMessage('Format tanggal dan waktu tidak valid'),
    body('duration').optional().isInt({ min: 5 }).withMessage('Durasi minimal 5 menit'),
    body('status').optional().isIn(['pending', 'confirmed', 'cancelled', 'completed']),
    body('notes').optional().trim()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { employee_id, service_id, scheduled_date, duration, status, notes } = req.body;
      
      // Check if appointment exists
      const appointment = await Appointment.findOne({
        where: {
          id,
          tenant_id: tenantId
        },
        include: [
          {
            model: Service,
            as: 'service'
          }
        ]
      });
      
      if (!appointment) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Janji temu tidak ditemukan'
        });
      }
      
      // Check if appointment is already cancelled or completed
      if (['cancelled', 'completed'].includes(appointment.status) && status !== appointment.status) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Janji temu yang sudah dibatalkan atau selesai tidak dapat diubah'
        });
      }
      
      // Prepare update object
      const updateData = {};
      
      // If employee is being updated
      if (employee_id && employee_id !== appointment.employee_id) {
        // Check if employee exists and belongs to tenant
        const employee = await Employee.findOne({
          where: {
            id: employee_id,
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
        
        // Check if employee has required role for service
        const serviceToCheck = service_id ? 
          await Service.findByPk(service_id) : 
          appointment.service;
          
        if (serviceToCheck && serviceToCheck.required_role !== 'ANY' && employee.role !== serviceToCheck.required_role) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `Layanan ini hanya dapat dilakukan oleh karyawan dengan peran ${serviceToCheck.required_role}`
          });
        }
        
        updateData.employee_id = employee_id;
      }
      
      // If service is being updated
      if (service_id && service_id !== appointment.service_id) {
        // Check if service exists and belongs to tenant
        const service = await Service.findOne({
          where: {
            id: service_id,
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
        
        // Check if service is active
        if (!service.is_active) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Layanan tidak aktif'
          });
        }
        
        updateData.service_id = service_id;
        
        // If duration not specified, use service duration
        if (!duration) {
          updateData.duration = service.duration;
        }
      }
      
      // If scheduled date is being updated
      if (scheduled_date) {
        // Format scheduled date
        const appointmentDate = moment(scheduled_date);
        
        // Check if scheduled date is in the past
        if (appointmentDate.isBefore(moment())) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Tanggal dan waktu janji temu tidak dapat di masa lalu'
          });
        }
        
        // Calculate end time
        const appointmentDuration = duration || appointment.duration;
        const endTime = moment(appointmentDate).add(appointmentDuration, 'minutes').toDate();
        
        // Check for scheduling conflicts
        const conflictingAppointments = await Appointment.findAll({
          where: {
            id: { [Op.ne]: id },
            employee_id: employee_id || appointment.employee_id,
            status: { [Op.in]: ['pending', 'confirmed'] },
            [Op.or]: [
              // New appointment starts during an existing appointment
              {
                scheduled_date: { [Op.lte]: appointmentDate.toDate() },
                [Op.and]: sequelize.literal(`(scheduled_date + (duration || ' minutes')::interval) > '${appointmentDate.format('YYYY-MM-DD HH:mm:ss')}'`)
              },
              // New appointment ends during an existing appointment
              {
                scheduled_date: { [Op.between]: [appointmentDate.toDate(), endTime] }
              }
            ]
          }
        });
        
        if (conflictingAppointments.length > 0) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: 'Karyawan sudah memiliki janji temu pada waktu yang sama',
            conflicts: conflictingAppointments
          });
        }
        
        updateData.scheduled_date = appointmentDate.toDate();
      }
      
      // Set other update data
      if (duration) updateData.duration = duration;
      if (status) updateData.status = status;
      if (notes !== undefined) updateData.notes = notes;
      
      // Update appointment
      await appointment.update(updateData, { transaction });
      
      await transaction.commit();
      
      // Fetch updated appointment with related data
      const updatedAppointment = await Appointment.findByPk(appointment.id, {
        include: [
          {
            model: Employee,
            as: 'employee',
            attributes: ['id', 'name', 'role']
          },
          {
            model: Service,
            as: 'service',
            attributes: ['id', 'name', 'duration', 'price']
          }
        ]
      });
      
      return res.status(200).json({
        success: true,
        message: 'Janji temu berhasil diperbarui',
        data: updatedAppointment
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error updating appointment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memperbarui janji temu',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// PUT update appointment status
router.put('/:id/status',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID janji temu harus berupa angka'),
    body('status').isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Status tidak valid'),
    body('notes').optional().trim()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { status, notes } = req.body;
      
      // Check if appointment exists
      const appointment = await Appointment.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!appointment) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Janji temu tidak ditemukan'
        });
      }
      
      // Check if appointment is already cancelled or completed
      if (['cancelled', 'completed'].includes(appointment.status) && status !== appointment.status) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Janji temu yang sudah dibatalkan atau selesai tidak dapat diubah'
        });
      }
      
      // Update appointment status
      const updateData = { status };
      if (notes !== undefined) updateData.notes = notes;
      
      await appointment.update(updateData, { transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: `Status janji temu berhasil diubah menjadi ${status}`,
        data: appointment
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error updating appointment status ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memperbarui status janji temu',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// DELETE appointment
router.delete('/:id',
  extractTenantId,
  [
    param('id').isInt().withMessage('ID janji temu harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { tenantId } = req;
      
      // Check if appointment exists
      const appointment = await Appointment.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!appointment) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Janji temu tidak ditemukan'
        });
      }
      
      // Check if appointment is already completed
      if (appointment.status === 'completed') {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Janji temu yang sudah selesai tidak dapat dihapus'
        });
      }
      
      // If appointment is confirmed and in the future, change status to cancelled instead of deleting
      if (appointment.status === 'confirmed' && moment(appointment.scheduled_date).isAfter(moment())) {
        await appointment.update({
          status: 'cancelled'
        }, { transaction });
        
        await transaction.commit();
        
        return res.status(200).json({
          success: true,
          message: 'Janji temu telah dibatalkan'
        });
      }
      
      // Delete appointment
      await appointment.destroy({ transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Janji temu berhasil dihapus'
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error deleting appointment ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menghapus janji temu',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

module.exports = router;
