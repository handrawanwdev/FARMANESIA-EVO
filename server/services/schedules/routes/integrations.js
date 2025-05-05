/**
 * API untuk integrasi antara Schedules service dengan service lainnya
 * Farmanesia-EVO
 */

const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const axios = require('axios');
const db = require('../models');
const { logger } = require('../utils/logger');

// Base URL untuk service lain
const CUSTOMERS_SERVICE_URL = process.env.CUSTOMERS_SERVICE_URL || 'http://customers-service:3000';

/**
 * @route GET /api/integrations/customer/:customerId/appointments
 * @desc Mendapatkan semua appointment untuk customer tertentu (untuk integrasi dengan Customers service)
 */
router.get('/customer/:customerId/appointments', [
  param('customerId').isInt().withMessage('ID pelanggan harus berupa angka')
], async (req, res) => {
  // Validasi input
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validasi gagal',
      errors: errors.array()
    });
  }

  try {
    const { customerId } = req.params;
    const { status, limit = 50, offset = 0 } = req.query;

    // Filter berdasarkan query params
    const where = {
      customer_id: customerId
    };

    if (status) {
      where.status = status;
    }

    // Ambil data appointment dengan include model terkait
    const appointments = await db.Appointment.findAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['scheduled_date', 'DESC']],
      include: [
        {
          model: db.Employee,
          attributes: ['id', 'name', 'role', 'phone', 'email']
        },
        {
          model: db.Service,
          attributes: ['id', 'name', 'duration', 'price', 'description']
        }
      ]
    });

    const count = await db.Appointment.count({ where });

    res.json({
      success: true,
      data: appointments,
      meta: {
        total: count,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    logger.error(`Error fetching appointments for customer: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data appointment',
      error: error.message
    });
  }
});

/**
 * @route GET /api/integrations/customer/:customerId/check
 * @desc Memeriksa apakah pelanggan memiliki appointment (untuk verifikasi Customers service)
 */
router.get('/customer/:customerId/check', [
  param('customerId').isInt().withMessage('ID pelanggan harus berupa angka')
], async (req, res) => {
  // Validasi input
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validasi gagal',
      errors: errors.array()
    });
  }

  try {
    const { customerId } = req.params;

    // Cek apakah customer memiliki appointment active
    const appointmentCount = await db.Appointment.count({
      where: {
        customer_id: customerId,
        status: ['pending', 'confirmed'] // Hanya cek yang belum selesai
      }
    });

    res.json({
      success: true,
      has_appointments: appointmentCount > 0,
      appointment_count: appointmentCount
    });
  } catch (error) {
    logger.error(`Error checking appointments for customer: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memeriksa data appointment',
      error: error.message
    });
  }
});

/**
 * @route GET /api/integrations/customer-data
 * @desc Mendapatkan data pelanggan dari Customers service (untuk penggunaan internal)
 */
router.get('/customer-data', [
  query('ids').optional().isString().withMessage('ID pelanggan harus berupa string dengan format: id1,id2,id3')
], async (req, res) => {
  try {
    const { ids } = req.query;
    
    if (!ids) {
      return res.status(400).json({
        success: false,
        message: 'Parameter ids diperlukan'
      });
    }
    
    // Split ids string to array
    const customerIds = ids.split(',').map(id => parseInt(id.trim()));
    
    // Fetch customer data from Customers service
    const customerDataPromises = customerIds.map(async (id) => {
      try {
        const response = await axios.get(`${CUSTOMERS_SERVICE_URL}/api/customers/${id}`);
        return response.data.data;
      } catch (error) {
        logger.error(`Error fetching customer data for ID ${id}: ${error.message}`);
        return null;
      }
    });
    
    const customersData = await Promise.all(customerDataPromises);
    
    // Filter out null values (failed requests)
    const validCustomersData = customersData.filter(customer => customer !== null);
    
    res.json({
      success: true,
      data: validCustomersData
    });
  } catch (error) {
    logger.error(`Error fetching customer data: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data pelanggan',
      error: error.message
    });
  }
});

/**
 * @route GET /api/integrations/most-active-customers
 * @desc Mendapatkan daftar pelanggan paling aktif berdasarkan jumlah appointment
 */
router.get('/most-active-customers', [
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit harus berupa angka antara 1-100')
], async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    // Ambil pelanggan dengan jumlah appointment terbanyak
    const activeCustomers = await db.Appointment.findAll({
      attributes: [
        'customer_id',
        [db.sequelize.fn('COUNT', db.sequelize.col('customer_id')), 'appointment_count']
      ],
      group: ['customer_id'],
      order: [[db.sequelize.literal('appointment_count'), 'DESC']],
      limit: parseInt(limit),
      raw: true
    });
    
    if (activeCustomers.length === 0) {
      return res.json({
        success: true,
        data: []
      });
    }
    
    // Ambil ID customer untuk fetch data lengkap
    const customerIds = activeCustomers.map(c => c.customer_id).join(',');
    
    try {
      // Fetch customer data from Customers service
      const customersResponse = await axios.get(`${CUSTOMERS_SERVICE_URL}/api/integrations/customer-data?ids=${customerIds}`);
      
      // Gabungkan data customer dengan appointment count
      const enrichedCustomers = activeCustomers.map(customer => {
        const customerData = customersResponse.data.data.find(c => c.id === customer.customer_id);
        return {
          ...customerData,
          appointment_count: parseInt(customer.appointment_count)
        };
      }).filter(customer => customer.id); // Filter out customers without data
      
      res.json({
        success: true,
        data: enrichedCustomers
      });
    } catch (error) {
      // Jika gagal fetch data customer, tetap kembalikan data appointment count
      logger.error(`Error fetching customer data: ${error.message}`, { error });
      res.json({
        success: true,
        data: activeCustomers,
        warning: 'Gagal mengambil data detail pelanggan, hanya ID yang tersedia'
      });
    }
  } catch (error) {
    logger.error(`Error fetching most active customers: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data pelanggan paling aktif',
      error: error.message
    });
  }
});

module.exports = router;
