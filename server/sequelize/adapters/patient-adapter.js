'use strict';

const { Op, fn, col, literal } = require('sequelize');
const db = require('../../../models');
const logger = require('../../monitoring').logger.child({ service: 'patient-adapter' });

/**
 * Mendapatkan daftar pasien dengan filter dan pagination
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {string} [params.search] - Kata kunci pencarian (akan mencari di nama, medical record number, telepon)
 * @param {string} [params.status] - Status pasien (active, inactive)
 * @param {number} [params.page=1] - Halaman untuk pagination
 * @param {number} [params.limit=10] - Limit jumlah data per halaman
 * @returns {Promise<Object>} Daftar pasien dengan total count dan pagination info
 */
const getPatients = async (params = {}) => {
  try {
    const { 
      tenantId, 
      search, 
      status, 
      page = 1, 
      limit = 10, 
      sortBy = 'name', 
      sortOrder = 'asc' 
    } = params;
    
    const offset = (page - 1) * limit;
    const whereClause = {};
    
    if (tenantId) {
      whereClause.tenantId = tenantId;
    }
    
    if (status) {
      whereClause.status = status;
    }
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { medicalRecordNumber: { [Op.iLike]: `%${search}%` } },
        { phone: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    // @ts-ignore
    const { count, rows } = await db.Patient.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: offset,
      order: [[sortBy, sortOrder]],
      include: [{
        model: db.MedicalRecord,
        as: 'medicalRecords',
        attributes: ['id', 'visitDate', 'diagnosis'],
        limit: 1,
        order: [['visitDate', 'DESC']],
        required: false
      }]
    });
    
    return {
      data: rows.map(patient => patient.toJSON()),
      meta: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    logger.error('Error fetching patients:', error);
    throw error;
  }
};

/**
 * Mendapatkan detail pasien berdasarkan ID
 * @param {Object} params - Parameter untuk query
 * @param {string} params.id - ID pasien
 * @param {string} [params.tenantId] - ID tenant
 * @returns {Promise<Object>} Detail pasien
 */
const getPatientById = async (params = {}) => {
  try {
    const { id, tenantId } = params;
    
    if (!id) {
      throw new Error('Patient ID is required');
    }
    
    const whereClause = { id };
    
    if (tenantId) {
      whereClause.tenantId = tenantId;
    }
    
    // @ts-ignore
    const patient = await db.Patient.findOne({
      where: whereClause,
      include: [
        {
          model: db.MedicalRecord,
          as: 'medicalRecords',
          limit: 5,
          order: [['visitDate', 'DESC']],
          required: false
        },
        {
          model: db.Appointment,
          as: 'appointments',
          limit: 5,
          order: [['scheduledTime', 'DESC']],
          required: false
        },
        {
          model: db.Prescription,
          as: 'prescriptions',
          limit: 5,
          order: [['issuedDate', 'DESC']],
          include: [{
            model: db.PrescriptionItem,
            as: 'items'
          }],
          required: false
        }
      ]
    });
    
    if (!patient) {
      throw new Error(`Patient with ID ${id} not found`);
    }
    
    return patient.toJSON();
  } catch (error) {
    logger.error(`Error fetching patient by ID ${params.id}:`, error);
    throw error;
  }
};

/**
 * Membuat pasien baru
 * @param {Object} data - Data pasien yang akan dibuat
 * @returns {Promise<Object>} Pasien yang baru dibuat
 */
const createPatient = async (data) => {
  try {
    // Validasi input
    if (!data.name || !data.tenantId) {
      throw new Error('Missing required fields: name, tenantId');
    }
    
    // Generate medical record number jika tidak ada
    if (!data.medicalRecordNumber) {
      const date = new Date();
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      data.medicalRecordNumber = `MRN-${year}${month}-${random}`;
    }
    
    // @ts-ignore
    const patient = await db.Patient.create({
      ...data,
      registrationDate: data.registrationDate || new Date()
    });
    
    return patient.toJSON();
  } catch (error) {
    logger.error('Error creating patient:', error);
    throw error;
  }
};

/**
 * Memperbarui data pasien
 * @param {Object} params - Parameter untuk update
 * @param {string} params.id - ID pasien yang akan diupdate
 * @param {string} params.tenantId - ID tenant
 * @param {Object} params.data - Data pasien yang akan diupdate
 * @returns {Promise<Object>} Pasien yang sudah diupdate
 */
const updatePatient = async (params) => {
  try {
    const { id, tenantId, data } = params;
    
    if (!id || !tenantId) {
      throw new Error('Missing required fields: id, tenantId');
    }
    
    // @ts-ignore
    const patient = await db.Patient.findOne({
      where: {
        id,
        tenantId
      }
    });
    
    if (!patient) {
      throw new Error(`Patient with ID ${id} not found`);
    }
    
    // Update data pasien
    await patient.update(data);
    
    // Fetch kembali data lengkap dengan relasi
    // @ts-ignore
    const updatedPatient = await db.Patient.findOne({
      where: {
        id,
        tenantId
      },
      include: [
        {
          model: db.MedicalRecord,
          as: 'medicalRecords',
          limit: 5,
          order: [['visitDate', 'DESC']],
          required: false
        },
        {
          model: db.Appointment,
          as: 'appointments',
          limit: 5,
          order: [['scheduledTime', 'DESC']],
          required: false
        }
      ]
    });
    
    return updatedPatient.toJSON();
  } catch (error) {
    logger.error(`Error updating patient with ID ${params.id}:`, error);
    throw error;
  }
};

/**
 * Menghapus pasien (soft delete)
 * @param {Object} params - Parameter untuk delete
 * @param {string} params.id - ID pasien yang akan dihapus
 * @param {string} params.tenantId - ID tenant
 * @returns {Promise<boolean>} Status keberhasilan
 */
const deletePatient = async (params) => {
  try {
    const { id, tenantId } = params;
    
    if (!id || !tenantId) {
      throw new Error('Missing required fields: id, tenantId');
    }
    
    // @ts-ignore
    const patient = await db.Patient.findOne({
      where: {
        id,
        tenantId
      }
    });
    
    if (!patient) {
      throw new Error(`Patient with ID ${id} not found`);
    }
    
    // Soft delete
    await patient.destroy();
    
    return true;
  } catch (error) {
    logger.error(`Error deleting patient with ID ${params.id}:`, error);
    throw error;
  }
};

/**
 * Mendapatkan statistik pasien (total, aktif, tidak aktif, baru bulan ini)
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @returns {Promise<Object>} Statistik pasien
 */
const getPatientStats = async (params = {}) => {
  try {
    const { tenantId } = params;
    
    const whereClause = {};
    if (tenantId) {
      whereClause.tenantId = tenantId;
    }
    
    // Hitung total pasien
    // @ts-ignore
    const totalPatients = await db.Patient.count({
      where: whereClause
    });
    
    // Hitung pasien aktif
    // @ts-ignore
    const activePatients = await db.Patient.count({
      where: {
        ...whereClause,
        status: 'active'
      }
    });
    
    // Hitung pasien tidak aktif
    // @ts-ignore
    const inactivePatients = await db.Patient.count({
      where: {
        ...whereClause,
        status: 'inactive'
      }
    });
    
    // Hitung pasien baru bulan ini
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    // @ts-ignore
    const newPatientsThisMonth = await db.Patient.count({
      where: {
        ...whereClause,
        registrationDate: {
          [Op.gte]: firstDayOfMonth
        }
      }
    });
    
    return {
      total: totalPatients,
      active: activePatients,
      inactive: inactivePatients,
      newThisMonth: newPatientsThisMonth
    };
  } catch (error) {
    logger.error('Error fetching patient statistics:', error);
    throw error;
  }
};

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientStats
};
