/**
 * API untuk integrasi antara Customers service dengan service lainnya
 * Farmanesia-EVO
 */

const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const axios = require('axios');
const db = require('../models');
const { logger } = require('../utils/logger');

// Base URL untuk service lain
const SCHEDULES_SERVICE_URL = process.env.SCHEDULES_SERVICE_URL || 'http://schedules-service:3000';

/**
 * @route GET /api/integrations/customer-data
 * @desc Mendapatkan data detail pelanggan berdasarkan IDs (untuk penggunaan oleh service lain)
 */
router.get('/customer-data', [
  query('ids').isString().withMessage('ID pelanggan harus berupa string dengan format: id1,id2,id3')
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
    const { ids } = req.query;
    
    // Split ids string ke array
    const customerIds = ids.split(',').map(id => parseInt(id.trim()));
    
    // Cari data pelanggan sesuai dengan ID
    const customers = await db.Customer.findAll({
      where: {
        id: customerIds
      },
      include: [
        {
          model: db.Segment,
          through: { attributes: [] },
          attributes: ['id', 'name', 'description']
        }
      ]
    });
    
    res.json({
      success: true,
      data: customers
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
 * @route GET /api/integrations/customer/:customerId/with-appointments
 * @desc Mendapatkan data pelanggan beserta appointment-nya (integrasi dengan Schedules service)
 */
router.get('/customer/:customerId/with-appointments', [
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
    
    // Ambil data pelanggan
    const customer = await db.Customer.findByPk(customerId, {
      include: [
        {
          model: db.Segment,
          through: { attributes: [] },
          attributes: ['id', 'name', 'description']
        },
        {
          model: db.CustomerNote,
          attributes: ['id', 'note', 'created_at', 'created_by']
        }
      ]
    });
    
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Pelanggan tidak ditemukan'
      });
    }
    
    // Ambil data appointment dari Schedules service
    try {
      const appointmentsResponse = await axios.get(
        `${SCHEDULES_SERVICE_URL}/api/integrations/customer/${customerId}/appointments`
      );
      
      // Gabungkan data pelanggan dengan appointment
      const customerData = customer.toJSON();
      customerData.appointments = appointmentsResponse.data.data;
      
      res.json({
        success: true,
        data: customerData
      });
    } catch (error) {
      // Jika gagal fetch appointment, tetap kembalikan data pelanggan
      logger.error(`Error fetching appointments for customer: ${error.message}`, { error });
      res.json({
        success: true,
        data: customer,
        warnings: ['Gagal mengambil data appointment']
      });
    }
  } catch (error) {
    logger.error(`Error fetching customer with appointments: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data pelanggan dengan appointment',
      error: error.message
    });
  }
});

/**
 * @route GET /api/integrations/segments/:segmentId/stats
 * @desc Mendapatkan statistik segment termasuk appointment (integrasi dengan Schedules service)
 */
router.get('/segments/:segmentId/stats', [
  param('segmentId').isInt().withMessage('ID segment harus berupa angka')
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
    const { segmentId } = req.params;
    
    // Ambil data segment
    const segment = await db.Segment.findByPk(segmentId);
    
    if (!segment) {
      return res.status(404).json({
        success: false,
        message: 'Segment tidak ditemukan'
      });
    }
    
    // Hitung total pelanggan dalam segment
    const customerCount = await db.CustomerSegment.count({
      where: { segment_id: segmentId }
    });
    
    // Ambil daftar customer IDs untuk segment ini
    const customers = await db.CustomerSegment.findAll({
      where: { segment_id: segmentId },
      attributes: ['customer_id']
    });
    
    const customerIds = customers.map(c => c.customer_id);
    
    // Data statistik dasar
    const statsData = {
      segment_id: segment.id,
      segment_name: segment.name,
      description: segment.description,
      customer_count: customerCount,
      appointment_stats: null
    };
    
    if (customerIds.length > 0) {
      // Jika ada pelanggan dalam segment, coba ambil data appointment
      try {
        // Ambil statistik appointment dari Schedules service
        // Pakai customer IDs untuk query
        const statsUrl = `${SCHEDULES_SERVICE_URL}/api/integrations/segment-appointment-stats`;
        const statsResponse = await axios.post(statsUrl, {
          customer_ids: customerIds
        });
        
        statsData.appointment_stats = statsResponse.data.data;
      } catch (error) {
        logger.error(`Error fetching segment appointment stats: ${error.message}`, { error });
        // Gagal ambil data statistik appointment, tetap lanjutkan
      }
    }
    
    res.json({
      success: true,
      data: statsData
    });
  } catch (error) {
    logger.error(`Error fetching segment stats: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil statistik segment',
      error: error.message
    });
  }
});

/**
 * @route GET /api/integrations/customer/:customerId/check-delete
 * @desc Memeriksa apakah pelanggan bisa dihapus (integrasi dengan Schedules service)
 */
router.get('/customer/:customerId/check-delete', [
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
    
    // Periksa apakah ada appointment untuk pelanggan ini
    try {
      const response = await axios.get(
        `${SCHEDULES_SERVICE_URL}/api/integrations/customer/${customerId}/check`
      );
      
      const hasAppointments = response.data.has_appointments;
      
      res.json({
        success: true,
        can_delete: !hasAppointments,
        reason: hasAppointments ? 
          'Pelanggan memiliki appointment aktif. Batalkan appointment terlebih dahulu.' : null
      });
    } catch (error) {
      // Jika gagal memeriksa, anggap tidak ada appointment
      logger.error(`Error checking appointments for deletion: ${error.message}`, { error });
      res.json({
        success: true,
        can_delete: true,
        warnings: ['Gagal memeriksa data appointment, pastikan pelanggan tidak memiliki appointment aktif']
      });
    }
  } catch (error) {
    logger.error(`Error checking if customer can be deleted: ${error.message}`, { error });
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memeriksa apakah pelanggan bisa dihapus',
      error: error.message
    });
  }
});

module.exports = router;
