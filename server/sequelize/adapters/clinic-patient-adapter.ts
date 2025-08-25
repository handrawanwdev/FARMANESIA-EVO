import { Op } from 'sequelize';
import db from '../../../models';
import logger from '@/server/monitoring/logger';
import { withTimeout, TIMEOUTS } from '@/server/utils/timeout';

// Get the sequelize instance from db
const sequelize = (db as any).sequelize;

/**
 * Adapter for clinic patient operations using Sequelize
 * Handles all database operations for patients in the clinic module
 */

/**
 * Search for patient by identity number (NIK) or medical record number
 * @param type Search type - 'nik' or 'medicalRecord'
 * @param term Search term
 * @param tenantId Tenant ID
 * @returns Patient data with visit history
 */
export const searchPatientByIdentifier = async (
  type: string,
  term: string,
  tenantId: string
) => {
  // Log the search attempt
  logger.info('Searching for patient by identifier', {
    module: 'clinic-patient-adapter',
    function: 'searchPatientByIdentifier',
    tenantId,
    searchType: type,
    searchTerm: term
  });

  try {
    // Create a where clause based on search type
    const whereClause = type === 'nik' 
      ? { identityNumber: term, tenantId }
      : { medicalRecordNumber: term, tenantId };
    
    // Use withTimeout to prevent hanging operations
    const result = await withTimeout(
      (db as any).Patient.findOne({
        where: whereClause,
        include: [
          {
            model: (db as any).MedicalRecord,
            as: 'medicalRecords',
            include: [
              {
                model: (db as any).Visit,
                as: 'visits',
                include: [
                  {
                    model: (db as any).Prescription,
                    as: 'prescriptions',
                    include: [
                      {
                        model: (db as any).PrescriptionItem,
                        as: 'items'
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      }),
      TIMEOUTS.MEDIUM,
      'Patient search operation timed out'
    );
    
    if (!result) {
      logger.info('Patient not found', { type, term });
      return null;
    }
    
    // Format data for frontend
    const patient = result as any;
    
    const formattedVisits = patient.medicalRecords.flatMap((record: any) => 
      record.visits.map((visit: any) => ({
        id: visit.id,
        date: visit.date,
        polyclinic: visit.departmentName,
        doctor: visit.doctorName,
        diagnosis: record.diagnosisName,
        prescriptions: visit.prescriptions.flatMap((p: any) => 
          p.items.map((item: any) => item.name)
        )
      }))
    );
    
    logger.info('Patient found', { patientId: patient.id });
    
    return {
      id: patient.id,
      name: patient.name,
      medicalRecordNumber: patient.medicalRecordNumber,
      identityNumber: patient.identityNumber,
      birthDate: patient.birthDate,
      gender: patient.gender,
      address: patient.address,
      phone: patient.phoneNumber,
      insuranceType: patient.insuranceType,
      insuranceNumber: patient.insuranceNumber,
      lastVisit: patient.lastVisit,
      history: formattedVisits,
      isFromMock: false
    };
  } catch (error) {
    logger.error('Error searching for patient', { error });
    throw error;
  }
};

/**
 * Get patient list with optional filters
 * @param filters Search filters
 * @param pagination Pagination options
 * @param tenantId Tenant ID
 * @returns Paginated list of patients
 */
export const getPatients = async (
  filters: any = {},
  pagination: { page: number; limit: number },
  tenantId: string
) => {
  // Log the operation
  logger.info('Getting patient list', {
    module: 'clinic-patient-adapter',
    function: 'getPatients',
    tenantId
  });

  try {
    const { page = 1, limit = 10 } = pagination;
    const offset = (page - 1) * limit;
    
    const whereClause: any = { tenantId };
    
    // Apply filters if available
    if (filters.search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${filters.search}%` } },
        { identityNumber: { [Op.iLike]: `%${filters.search}%` } },
        { medicalRecordNumber: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }
    
    if (filters.gender) {
      whereClause.gender = filters.gender;
    }
    
    if (filters.insuranceType) {
      whereClause.insuranceType = filters.insuranceType;
    }
    
    // Use Promise.all with withTimeout to handle both queries
    const [patients, total] = await Promise.all([
      withTimeout(
        (db as any).Patient.findAll({
          where: whereClause,
          limit,
          offset,
          order: [['name', 'ASC']]
        }),
        TIMEOUTS.MEDIUM,
        'Patient list query timed out'
      ),
      withTimeout(
        (db as any).Patient.count({ where: whereClause }),
        TIMEOUTS.SHORT,
        'Patient count query timed out'
      )
    ]);
    
    logger.info('Retrieved patient list', { 
      count: Array.isArray(patients) ? patients.length : 0,
      total: typeof total === 'number' ? total : 0,
      page,
      limit
    });
    
    return {
      data: patients || [],
      meta: {
        total: typeof total === 'number' ? total : 0,
        page,
        limit,
        totalPages: typeof total === 'number' ? Math.ceil(total / limit) : 0
      }
    };
  } catch (error) {
    logger.error('Error getting patient list', { error });
    throw error;
  }
};

export default {
  searchPatientByIdentifier,
  getPatients
};
