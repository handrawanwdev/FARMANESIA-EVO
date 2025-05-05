const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const { createServiceLogger } = require('../../../monitoring');
const logger = createServiceLogger('schedules-service');
const { Employee, EmployeeSchedule, ScheduleExchange, sequelize } = require('../models');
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

// GET schedules for all employees
router.get('/', 
  extractTenantId,
  [
    query('start_date').optional().isDate().withMessage('Format tanggal mulai tidak valid'),
    query('end_date').optional().isDate().withMessage('Format tanggal akhir tidak valid'),
    query('employee_id').optional().isInt(),
    query('role').optional().isIn(['PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF']),
    query('shift').optional().isIn(['Pagi', 'Siang', 'Malam', 'Libur'])
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { tenantId } = req;
      const { start_date, end_date, employee_id, role, shift } = req.query;
      
      // Set default date range if not provided
      const startDate = start_date ? moment(start_date).format('YYYY-MM-DD') : moment().startOf('month').format('YYYY-MM-DD');
      const endDate = end_date ? moment(end_date).format('YYYY-MM-DD') : moment().add(1, 'month').endOf('month').format('YYYY-MM-DD');
      
      // Validate date range
      if (moment(endDate).diff(moment(startDate), 'days') > 90) {
        return res.status(400).json({
          success: false,
          message: 'Rentang waktu maksimal adalah 90 hari'
        });
      }
      
      // Build employee query conditions
      const employeeWhere = { tenant_id: tenantId };
      if (role) {
        employeeWhere.role = role;
      }
      if (employee_id) {
        employeeWhere.id = employee_id;
      }
      
      // Build schedule query conditions
      const scheduleWhere = {
        date: {
          [Op.between]: [startDate, endDate]
        }
      };
      
      if (shift) {
        scheduleWhere.shift = shift;
      }
      
      // Get all employees with their schedules
      const employees = await Employee.findAll({
        where: employeeWhere,
        include: [
          {
            model: EmployeeSchedule,
            as: 'schedules',
            required: false,
            where: scheduleWhere
          }
        ],
        order: [
          ['name', 'ASC'],
          [{ model: EmployeeSchedule, as: 'schedules' }, 'date', 'ASC']
        ]
      });
      
      return res.status(200).json({
        success: true,
        data: employees,
        meta: {
          start_date: startDate,
          end_date: endDate
        }
      });
    } catch (error) {
      logger.error('Error fetching schedules:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data jadwal',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// GET schedule for a specific employee
router.get('/employee/:id', 
  extractTenantId,
  [
    param('id').isInt().withMessage('ID karyawan harus berupa angka'),
    query('start_date').optional().isDate().withMessage('Format tanggal mulai tidak valid'),
    query('end_date').optional().isDate().withMessage('Format tanggal akhir tidak valid')
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { tenantId } = req;
      const { start_date, end_date } = req.query;
      
      // Set default date range if not provided
      const startDate = start_date ? moment(start_date).format('YYYY-MM-DD') : moment().startOf('month').format('YYYY-MM-DD');
      const endDate = end_date ? moment(end_date).format('YYYY-MM-DD') : moment().add(1, 'month').endOf('month').format('YYYY-MM-DD');
      
      // Check if employee exists
      const employee = await Employee.findOne({
        where: {
          id,
          tenant_id: tenantId
        }
      });
      
      if (!employee) {
        return res.status(404).json({
          success: false,
          message: 'Karyawan tidak ditemukan'
        });
      }
      
      // Get employee's schedules
      const schedules = await EmployeeSchedule.findAll({
        where: {
          employee_id: id,
          date: {
            [Op.between]: [startDate, endDate]
          }
        },
        order: [['date', 'ASC']]
      });
      
      // Get employee's schedule exchanges
      const exchanges = await ScheduleExchange.findAll({
        where: {
          [Op.or]: [
            { requester_id: id },
            { requested_id: id }
          ]
        },
        include: [
          {
            model: Employee,
            as: 'requester',
            attributes: ['id', 'name']
          },
          {
            model: Employee,
            as: 'requested',
            attributes: ['id', 'name']
          },
          {
            model: EmployeeSchedule,
            as: 'requesterSchedule'
          },
          {
            model: EmployeeSchedule,
            as: 'requestedSchedule'
          }
        ],
        order: [['created_at', 'DESC']]
      });
      
      return res.status(200).json({
        success: true,
        data: {
          employee,
          schedules,
          exchanges
        },
        meta: {
          start_date: startDate,
          end_date: endDate
        }
      });
    } catch (error) {
      logger.error(`Error fetching schedules for employee ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat mengambil data jadwal karyawan',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST create employee schedule
router.post('/', 
  extractTenantId,
  [
    body('employee_id').isInt().withMessage('ID karyawan harus berupa angka'),
    body('date').isDate().withMessage('Format tanggal tidak valid'),
    body('shift').isIn(['Pagi', 'Siang', 'Malam', 'Libur']).withMessage('Shift tidak valid'),
    body('start_time').optional({ checkFalsy: true }).matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Format waktu mulai tidak valid (HH:MM)'),
    body('end_time').optional({ checkFalsy: true }).matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Format waktu selesai tidak valid (HH:MM)')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { employee_id, date, shift, start_time, end_time } = req.body;
      const { tenantId } = req;
      
      // Check if employee exists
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
      
      // Format date
      const formattedDate = moment(date).format('YYYY-MM-DD');
      
      // Check if employee already has a schedule for this date
      const existingSchedule = await EmployeeSchedule.findOne({
        where: {
          employee_id,
          date: formattedDate
        }
      });
      
      if (existingSchedule) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Karyawan sudah memiliki jadwal pada tanggal tersebut'
        });
      }
      
      // Create schedule
      const schedule = await EmployeeSchedule.create({
        employee_id,
        date: formattedDate,
        shift,
        start_time,
        end_time
      }, { transaction });
      
      await transaction.commit();
      
      return res.status(201).json({
        success: true,
        message: 'Jadwal berhasil ditambahkan',
        data: schedule
      });
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating schedule:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menambahkan jadwal',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST bulk create employee schedules
router.post('/bulk', 
  extractTenantId,
  [
    body('schedules').isArray().withMessage('Jadwal harus berupa array'),
    body('schedules.*.employee_id').isInt().withMessage('ID karyawan harus berupa angka'),
    body('schedules.*.date').isDate().withMessage('Format tanggal tidak valid'),
    body('schedules.*.shift').isIn(['Pagi', 'Siang', 'Malam', 'Libur']).withMessage('Shift tidak valid'),
    body('schedules.*.start_time').optional({ checkFalsy: true }).matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Format waktu mulai tidak valid (HH:MM)'),
    body('schedules.*.end_time').optional({ checkFalsy: true }).matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Format waktu selesai tidak valid (HH:MM)')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { schedules } = req.body;
      const { tenantId } = req;
      
      // Validate all employees exist
      const employeeIds = [...new Set(schedules.map(s => s.employee_id))];
      const employees = await Employee.findAll({
        where: {
          id: { [Op.in]: employeeIds },
          tenant_id: tenantId
        }
      });
      
      if (employees.length !== employeeIds.length) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Beberapa karyawan tidak ditemukan'
        });
      }
      
      // Format dates and check for conflicts
      const formattedSchedules = schedules.map(s => ({
        ...s,
        date: moment(s.date).format('YYYY-MM-DD')
      }));
      
      // Check for existing schedules
      const existingSchedules = await EmployeeSchedule.findAll({
        where: {
          [Op.or]: formattedSchedules.map(s => ({
            employee_id: s.employee_id,
            date: s.date
          }))
        }
      });
      
      if (existingSchedules.length > 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Beberapa karyawan sudah memiliki jadwal pada tanggal yang dipilih',
          conflicts: existingSchedules
        });
      }
      
      // Create schedules
      const createdSchedules = await EmployeeSchedule.bulkCreate(formattedSchedules, { transaction });
      
      await transaction.commit();
      
      return res.status(201).json({
        success: true,
        message: `${createdSchedules.length} jadwal berhasil ditambahkan`,
        data: createdSchedules
      });
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating bulk schedules:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menambahkan jadwal massal',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// PUT update employee schedule
router.put('/:id', 
  extractTenantId,
  [
    param('id').isInt().withMessage('ID jadwal harus berupa angka'),
    body('shift').isIn(['Pagi', 'Siang', 'Malam', 'Libur']).withMessage('Shift tidak valid'),
    body('start_time').optional({ checkFalsy: true }).matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Format waktu mulai tidak valid (HH:MM)'),
    body('end_time').optional({ checkFalsy: true }).matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Format waktu selesai tidak valid (HH:MM)')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { shift, start_time, end_time } = req.body;
      
      // Check if schedule exists
      const schedule = await EmployeeSchedule.findByPk(id);
      
      if (!schedule) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Jadwal tidak ditemukan'
        });
      }
      
      // Check if employee belongs to tenant
      const employee = await Employee.findOne({
        where: {
          id: schedule.employee_id,
          tenant_id: req.tenantId
        }
      });
      
      if (!employee) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Karyawan tidak ditemukan'
        });
      }
      
      // Update schedule
      await schedule.update({
        shift,
        start_time,
        end_time
      }, { transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Jadwal berhasil diperbarui',
        data: schedule
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error updating schedule ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat memperbarui jadwal',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// DELETE employee schedule
router.delete('/:id', 
  extractTenantId,
  [
    param('id').isInt().withMessage('ID jadwal harus berupa angka')
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      
      // Check if schedule exists
      const schedule = await EmployeeSchedule.findByPk(id);
      
      if (!schedule) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Jadwal tidak ditemukan'
        });
      }
      
      // Check if employee belongs to tenant
      const employee = await Employee.findOne({
        where: {
          id: schedule.employee_id,
          tenant_id: req.tenantId
        }
      });
      
      if (!employee) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Karyawan tidak ditemukan'
        });
      }
      
      // Check if there are any pending schedule exchanges related to this schedule
      const exchangeCount = await ScheduleExchange.count({
        where: {
          [Op.or]: [
            { requester_schedule_id: id },
            { requested_schedule_id: id }
          ],
          status: 'pending'
        }
      });
      
      if (exchangeCount > 0) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Jadwal tidak dapat dihapus karena terdapat permintaan pertukaran jadwal yang masih tertunda'
        });
      }
      
      // Delete schedule
      await schedule.destroy({ transaction });
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: 'Jadwal berhasil dihapus'
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error deleting schedule ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menghapus jadwal',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// POST request schedule exchange
router.post('/exchange/request', 
  extractTenantId,
  [
    body('requester_id').isInt().withMessage('ID pemohon harus berupa angka'),
    body('requested_id').isInt().withMessage('ID penerima harus berupa angka'),
    body('requester_schedule_id').isInt().withMessage('ID jadwal pemohon harus berupa angka'),
    body('requested_schedule_id').isInt().withMessage('ID jadwal penerima harus berupa angka'),
    body('reason').optional().trim()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { requester_id, requested_id, requester_schedule_id, requested_schedule_id, reason } = req.body;
      const { tenantId } = req;
      
      // Check if employees exist and belong to tenant
      const requester = await Employee.findOne({
        where: {
          id: requester_id,
          tenant_id: tenantId
        }
      });
      
      const requested = await Employee.findOne({
        where: {
          id: requested_id,
          tenant_id: tenantId
        }
      });
      
      if (!requester || !requested) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Karyawan tidak ditemukan'
        });
      }
      
      // Check if schedules exist
      const requesterSchedule = await EmployeeSchedule.findOne({
        where: {
          id: requester_schedule_id,
          employee_id: requester_id
        }
      });
      
      const requestedSchedule = await EmployeeSchedule.findOne({
        where: {
          id: requested_schedule_id,
          employee_id: requested_id
        }
      });
      
      if (!requesterSchedule || !requestedSchedule) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Jadwal tidak ditemukan'
        });
      }
      
      // Check if there's already a pending exchange request for these schedules
      const existingExchange = await ScheduleExchange.findOne({
        where: {
          [Op.or]: [
            {
              requester_schedule_id,
              requested_schedule_id,
              status: 'pending'
            },
            {
              requester_schedule_id: requested_schedule_id,
              requested_schedule_id: requester_schedule_id,
              status: 'pending'
            }
          ]
        }
      });
      
      if (existingExchange) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Sudah ada permintaan pertukaran jadwal yang masih tertunda untuk jadwal ini'
        });
      }
      
      // Create exchange request
      const exchange = await ScheduleExchange.create({
        requester_id,
        requested_id,
        requester_schedule_id,
        requested_schedule_id,
        reason,
        status: 'pending'
      }, { transaction });
      
      await transaction.commit();
      
      return res.status(201).json({
        success: true,
        message: 'Permintaan pertukaran jadwal berhasil dibuat',
        data: exchange
      });
    } catch (error) {
      await transaction.rollback();
      logger.error('Error creating schedule exchange request:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat membuat permintaan pertukaran jadwal',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// PUT respond to schedule exchange request
router.put('/exchange/:id/respond', 
  extractTenantId,
  [
    param('id').isInt().withMessage('ID pertukaran jadwal harus berupa angka'),
    body('status').isIn(['approved', 'rejected']).withMessage('Status tidak valid'),
    body('response_note').optional().trim()
  ],
  handleValidationErrors,
  async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { status, response_note } = req.body;
      const { tenantId } = req;
      
      // Check if exchange request exists
      const exchange = await ScheduleExchange.findByPk(id, {
        include: [
          {
            model: Employee,
            as: 'requester',
            where: { tenant_id: tenantId }
          },
          {
            model: Employee,
            as: 'requested',
            where: { tenant_id: tenantId }
          },
          {
            model: EmployeeSchedule,
            as: 'requesterSchedule'
          },
          {
            model: EmployeeSchedule,
            as: 'requestedSchedule'
          }
        ]
      });
      
      if (!exchange) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: 'Permintaan pertukaran jadwal tidak ditemukan'
        });
      }
      
      // Check if exchange is pending
      if (exchange.status !== 'pending') {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: 'Permintaan pertukaran jadwal sudah diproses sebelumnya'
        });
      }
      
      // Update exchange request
      await exchange.update({
        status,
        response_note
      }, { transaction });
      
      // If approved, swap employee schedules
      if (status === 'approved') {
        const requesterSchedule = exchange.requesterSchedule;
        const requestedSchedule = exchange.requestedSchedule;
        
        // Update requester schedule
        await requesterSchedule.update({
          employee_id: exchange.requested_id
        }, { transaction });
        
        // Update requested schedule
        await requestedSchedule.update({
          employee_id: exchange.requester_id
        }, { transaction });
      }
      
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: `Permintaan pertukaran jadwal berhasil ${status === 'approved' ? 'disetujui' : 'ditolak'}`,
        data: exchange
      });
    } catch (error) {
      await transaction.rollback();
      logger.error(`Error responding to schedule exchange ${req.params.id}:`, error.message);
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat merespon permintaan pertukaran jadwal',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

module.exports = router;
