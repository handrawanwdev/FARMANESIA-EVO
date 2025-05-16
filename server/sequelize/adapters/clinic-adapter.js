'use strict';

const { Op, fn, col, literal } = require('sequelize');
const db = require('../../../models');
const logger = require('../../monitoring').logger.child({ service: 'clinic-adapter' });

/**
 * Adapter untuk mengambil data appointments dari database
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {string} [params.search] - Kata kunci pencarian
 * @param {string} [params.status] - Status janji temu
 * @param {string} [params.doctorId] - ID dokter
 * @param {string} [params.patientId] - ID pasien
 * @param {string} [params.startDate] - Tanggal mulai
 * @param {string} [params.endDate] - Tanggal selesai
 * @param {number} [params.page=1] - Halaman
 * @param {number} [params.limit=20] - Batas per halaman
 * @returns {Promise<Object>} Hasil query appointment
 */
async function getAppointments(params = {}) {
  try {
    const {
      tenantId,
      search,
      status,
      doctorId,
      patientId,
      startDate,
      endDate,
      page = 1,
      limit = 20
    } = params;

    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const offset = (pageNumber - 1) * limitNumber;

    // Menyiapkan filter berdasarkan parameter
    const whereClause = {};

    if (tenantId) {
      whereClause.tenantId = tenantId;
    }

    if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      whereClause.date = {
        [Op.gte]: new Date(startDate)
      };
    } else if (endDate) {
      whereClause.date = {
        [Op.lte]: new Date(endDate)
      };
    }

    if (status) {
      whereClause.status = status;
    }

    if (doctorId) {
      whereClause.doctorId = doctorId;
    }

    if (patientId) {
      whereClause.patientId = patientId;
    }

    // Mencari berdasarkan nama pasien atau dokter
    const includeOptions = [
      {
        model: db.User,
        as: 'patient',
        attributes: ['id', 'name']
      },
      {
        model: db.User,
        as: 'doctor',
        attributes: ['id', 'name', 'specialization']
      }
    ];

    // Tambahan kondisi pencarian jika ada search query
    if (search) {
      includeOptions.forEach(include => {
        include.where = {
          name: {
            [Op.iLike]: `%${search}%`
          }
        };
      });
    }

    // Ambil data appointment dengan pagination
    const { count, rows: appointments } = await db.Appointment.findAndCountAll({
      where: whereClause,
      include: includeOptions,
      order: [
        ['date', 'ASC'],
        ['timeSlot', 'ASC']
      ],
      offset,
      limit: limitNumber,
      distinct: true
    });

    // Transformasi data untuk response
    const formattedAppointments = appointments.map(appointment => {
      const appointmentDate = appointment.date instanceof Date ? 
        appointment.date.toISOString().split('T')[0] : 
        new Date(appointment.date).toISOString().split('T')[0];

      return {
        id: appointment.id,
        patientId: appointment.patientId,
        patientName: appointment.patient?.name || 'Unknown Patient',
        doctorId: appointment.doctorId,
        doctorName: `dr. ${appointment.doctor?.name || 'Unknown'}${appointment.doctor?.specialization ? `, ${appointment.doctor.specialization}` : ''}`,
        appointmentDate,
        appointmentTime: appointment.timeSlot,
        duration: appointment.duration,
        type: appointment.appointmentType,
        status: appointment.status,
        notes: appointment.notes,
        createdAt: appointment.createdAt.toISOString(),
        createdBy: appointment.createdBy
      };
    });

    // Menghitung total halaman
    const totalPages = Math.ceil(count / limitNumber);

    return {
      appointments: formattedAppointments,
      pagination: {
        total: count,
        page: pageNumber,
        limit: limitNumber,
        totalPages
      }
    };
  } catch (error) {
    logger.error('Error fetching appointments from database:', error);
    throw error;
  }
}

/**
 * Adapter untuk mengambil data prescriptions dari database
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {string} [params.patientId] - ID pasien
 * @param {string} [params.doctorId] - ID dokter
 * @param {string} [params.status] - Status resep
 * @param {number} [params.page=1] - Halaman
 * @param {number} [params.limit=20] - Batas per halaman
 * @returns {Promise<Object>} Hasil query prescription
 */
async function getPrescriptions(params = {}) {
  try {
    const {
      tenantId,
      patientId,
      doctorId,
      status,
      page = 1,
      limit = 20
    } = params;

    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const offset = (pageNumber - 1) * limitNumber;

    // Menyiapkan filter berdasarkan parameter
    const whereClause = {};

    if (tenantId) {
      whereClause.tenantId = tenantId;
    }

    if (patientId) {
      whereClause.patientId = patientId;
    }

    if (doctorId) {
      whereClause.doctorId = doctorId;
    }

    if (status) {
      whereClause.status = status;
    }

    // Persiapkan include untuk join dengan user dan items
    const includeOptions = [
      {
        model: db.User,
        as: 'patient',
        attributes: ['id', 'name']
      },
      {
        model: db.User,
        as: 'doctor',
        attributes: ['id', 'name', 'specialization']
      },
      {
        model: db.PrescriptionItem,
        as: 'items',
        attributes: ['id', 'medicationName', 'dosage', 'frequency', 'quantity', 'instructions', 'isFilled']
      }
    ];
    
    // Ambil data dengan pagination
    const { count, rows: prescriptions } = await db.Prescription.findAndCountAll({
      where: whereClause,
      include: includeOptions,
      order: [['createdAt', 'DESC']],
      offset,
      limit: limitNumber,
      distinct: true
    });
    
    // Format data untuk response
    const formattedPrescriptions = prescriptions.map(prescription => ({
      id: prescription.id,
      patientId: prescription.patientId,
      patientName: prescription.patient?.name || 'Unknown Patient',
      doctorId: prescription.doctorId,
      doctorName: `dr. ${prescription.doctor?.name || 'Unknown'}${prescription.doctor?.specialization ? `, ${prescription.doctor.specialization}` : ''}`,
      medicalRecordId: prescription.medicalRecordId,
      status: prescription.status,
      prescriptionDate: prescription.createdAt.toISOString().split('T')[0],
      notes: prescription.notes,
      items: prescription.items || [],
      dispensingStatus: prescription.dispensingStatus,
      createdAt: prescription.createdAt.toISOString(),
      createdBy: prescription.createdBy,
      updatedAt: prescription.updatedAt?.toISOString(),
      updatedBy: prescription.updatedBy
    }));
    
    // Hitung total halaman
    const totalPages = Math.ceil(count / limitNumber);
    
    return {
      prescriptions: formattedPrescriptions,
      pagination: {
        total: count,
        page: pageNumber,
        limit: limitNumber,
        totalPages
      }
    };
  } catch (error) {
    logger.error('Error fetching prescriptions from database:', error);
    throw error;
  }
}

/**
 * Adapter untuk mengambil data medical records dari database
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {string} [params.patientId] - ID pasien
 * @param {string} [params.doctorId] - ID dokter
 * @param {number} [params.page=1] - Halaman
 * @param {number} [params.limit=20] - Batas per halaman
 * @returns {Promise<Object>} Hasil query medical records
 */
async function getMedicalRecords(params = {}) {
  try {
    const {
      tenantId,
      patientId,
      doctorId,
      page = 1,
      limit = 20
    } = params;

    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const offset = (pageNumber - 1) * limitNumber;

    // Menyiapkan filter berdasarkan parameter
    const whereClause = {};

    if (tenantId) {
      whereClause.tenantId = tenantId;
    }

    if (patientId) {
      whereClause.patientId = patientId;
    }

    if (doctorId) {
      whereClause.doctorId = doctorId;
    }

    // Persiapkan include untuk join dengan user
    const includeOptions = [
      {
        model: db.User,
        as: 'patient',
        attributes: ['id', 'name']
      },
      {
        model: db.User,
        as: 'doctor',
        attributes: ['id', 'name', 'specialization']
      },
      {
        model: db.Appointment,
        as: 'appointment',
        attributes: ['id', 'date', 'timeSlot', 'appointmentType']
      }
    ];
    
    // Ambil data dengan pagination
    const { count, rows: medicalRecords } = await db.MedicalRecord.findAndCountAll({
      where: whereClause,
      include: includeOptions,
      order: [['createdAt', 'DESC']],
      offset,
      limit: limitNumber,
      distinct: true
    });
    
    // Format data untuk response
    const formattedMedicalRecords = medicalRecords.map(record => ({
      id: record.id,
      patientId: record.patientId,
      patientName: record.patient?.name || 'Unknown Patient',
      doctorId: record.doctorId,
      doctorName: `dr. ${record.doctor?.name || 'Unknown'}${record.doctor?.specialization ? `, ${record.doctor.specialization}` : ''}`,
      appointmentId: record.appointmentId,
      appointment: record.appointment ? {
        id: record.appointment.id,
        date: record.appointment.date.toISOString().split('T')[0],
        time: record.appointment.timeSlot,
        type: record.appointment.appointmentType
      } : null,
      recordDate: record.recordDate.toISOString().split('T')[0],
      diagnosis: record.diagnosis,
      diagnosisCodes: record.diagnosisCodes || [],
      procedureCodes: record.procedureCodes || [],
      vitalSigns: record.vitalSigns || {},
      treatmentPlan: record.treatmentPlan,
      followUpDate: record.followUpDate ? record.followUpDate.toISOString().split('T')[0] : null,
      notes: record.notes,
      isConfidential: record.isConfidential,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt?.toISOString()
    }));
    
    // Hitung total halaman
    const totalPages = Math.ceil(count / limitNumber);
    
    return {
      medicalRecords: formattedMedicalRecords,
      pagination: {
        total: count,
        page: pageNumber,
        limit: limitNumber,
        totalPages
      }
    };
  } catch (error) {
    logger.error('Error fetching medical records from database:', error);
    throw error;
  }
}

/**
 * Mendapatkan dashboard clinic dengan statistik terkini
 * @param {Object} params - Parameter untuk dashboard
 * @param {string} [params.tenantId] - ID tenant
 * @returns {Promise<Object>} Data dashboard clinic
 */
async function getClinicDashboard(params = {}) {
  try {
    const { tenantId } = params;
    const whereClause = tenantId ? { tenantId } : {};
    
    const currentDate = new Date();
    const startOfDay = new Date(currentDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(currentDate.setHours(23, 59, 59, 999));
    
    // Ambil statistik appointment hari ini
    const todayAppointments = await db.Appointment.count({
      where: {
        ...whereClause,
        date: {
          [Op.between]: [startOfDay, endOfDay]
        }
      }
    });
    
    // Ambil statistik appointment berdasarkan status
    const appointmentsByStatus = await db.Appointment.findAll({
      attributes: [
        'status',
        [fn('COUNT', col('id')), 'count']
      ],
      where: {
        ...whereClause,
        date: {
          [Op.between]: [startOfDay, endOfDay]
        }
      },
      group: ['status'],
      raw: true
    });
    
    // Ambil jumlah pasien yang terdaftar
    const totalPatients = await db.User.count({
      where: {
        ...whereClause,
        role: 'PATIENT'
      }
    });
    
    // Ambil jumlah dokter yang terdaftar
    const totalDoctors = await db.User.count({
      where: {
        ...whereClause,
        role: 'DOCTOR'
      }
    });
    
    // Format statistik appointment berdasarkan status
    const formattedAppointmentsByStatus = {};
    appointmentsByStatus.forEach(item => {
      formattedAppointmentsByStatus[item.status] = parseInt(item.count);
    });
    
    // Format respons dashboard
    return {
      todayAppointments,
      appointmentsByStatus: formattedAppointmentsByStatus,
      totalPatients,
      totalDoctors,
      recentAppointments: await getRecentAppointments({ tenantId, limit: 5 }),
      pendingPrescriptions: await getPendingPrescriptions({ tenantId, limit: 5 })
    };
  } catch (error) {
    logger.error('Error fetching clinic dashboard from database:', error);
    throw error;
  }
}

/**
 * Mendapatkan appointment terbaru
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {number} [params.limit=5] - Batas jumlah data
 * @returns {Promise<Array>} Data appointment terbaru
 */
async function getRecentAppointments(params = {}) {
  try {
    const { tenantId, limit = 5 } = params;
    const whereClause = tenantId ? { tenantId } : {};
    
    const appointments = await db.Appointment.findAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'patient',
          attributes: ['id', 'name']
        },
        {
          model: db.User,
          as: 'doctor',
          attributes: ['id', 'name', 'specialization']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });
    
    return appointments.map(appointment => ({
      id: appointment.id,
      patientId: appointment.patientId,
      patientName: appointment.patient?.name || 'Unknown Patient',
      doctorId: appointment.doctorId,
      doctorName: `dr. ${appointment.doctor?.name || 'Unknown'}${appointment.doctor?.specialization ? `, ${appointment.doctor.specialization}` : ''}`,
      date: appointment.date.toISOString().split('T')[0],
      time: appointment.timeSlot,
      status: appointment.status,
      type: appointment.appointmentType
    }));
  } catch (error) {
    logger.error('Error fetching recent appointments from database:', error);
    throw error;
  }
}

/**
 * Mendapatkan prescription yang belum diproses
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {number} [params.limit=5] - Batas jumlah data
 * @returns {Promise<Array>} Data prescription yang belum diproses
 */
async function getPendingPrescriptions(params = {}) {
  try {
    const { tenantId, limit = 5 } = params;
    const whereClause = { 
      ...(tenantId ? { tenantId } : {}),
      dispensingStatus: 'pending'
    };
    
    const prescriptions = await db.Prescription.findAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'patient',
          attributes: ['id', 'name']
        },
        {
          model: db.User,
          as: 'doctor',
          attributes: ['id', 'name', 'specialization']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });
    
    return prescriptions.map(prescription => ({
      id: prescription.id,
      patientId: prescription.patientId,
      patientName: prescription.patient?.name || 'Unknown Patient',
      doctorId: prescription.doctorId,
      doctorName: `dr. ${prescription.doctor?.name || 'Unknown'}${prescription.doctor?.specialization ? `, ${prescription.doctor.specialization}` : ''}`,
      date: prescription.createdAt.toISOString().split('T')[0],
      status: prescription.status,
      dispensingStatus: prescription.dispensingStatus
    }));
  } catch (error) {
    logger.error('Error fetching pending prescriptions from database:', error);
    throw error;
  }
}

module.exports = {
  getAppointments,
  getPrescriptions,
  getMedicalRecords,
  getClinicDashboard,
  getRecentAppointments,
  getPendingPrescriptions
};
