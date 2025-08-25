import { Op } from 'sequelize';
import db from '../../../models';
import logger from '@/server/monitoring/logger';
import { withTimeout, TIMEOUTS } from '@/server/utils/timeout';

// Get the sequelize instance from db
const sequelize = (db as any).sequelize;

/**
 * Adapter for clinic integration operations using Sequelize
 * Handles all database operations for clinic integration features
 */

/**
 * Get inventory items for clinic integration
 * @param filters Filter options for inventory items
 * @param pagination Pagination options
 * @param tenantId Tenant ID
 * @returns Paginated list of inventory items
 */
export const getClinicInventory = async (
  filters: any = {},
  pagination: { page: number; limit: number },
  tenantId: string
) => {
  logger.info('Getting clinic inventory items', {
    module: 'clinic-integration-adapter',
    function: 'getClinicInventory',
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
        { sku: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }
    
    if (filters.category) {
      whereClause.categoryId = filters.category;
    }
    
    if (filters.status) {
      whereClause.status = filters.status;
    }
    
    // Use Promise.all with withTimeout to handle both queries
    const [products, total] = await Promise.all([
      withTimeout(
        (db as any).Product.findAll({
          where: whereClause,
          include: [
            {
              model: (db as any).ProductCategory,
              as: 'category',
              attributes: ['id', 'name']
            },
            {
              model: (db as any).ProductStock,
              as: 'stock',
              attributes: ['quantity', 'unit']
            }
          ],
          limit,
          offset,
          order: [['name', 'ASC']]
        }),
        TIMEOUTS.MEDIUM,
        'Clinic inventory query timed out'
      ),
      withTimeout(
        (db as any).Product.count({ where: whereClause }),
        TIMEOUTS.SHORT,
        'Clinic inventory count query timed out'
      )
    ]);
    
    logger.info('Retrieved clinic inventory items', { 
      count: Array.isArray(products) ? products.length : 0,
      total: typeof total === 'number' ? total : 0,
      page,
      limit
    });
    
    // Format data for clinic system
    const formattedProducts = Array.isArray(products) ? products.map((product: any) => ({
      id: product.id,
      name: product.name,
      sku: product.sku,
      description: product.description,
      category: product.category ? product.category.name : null,
      price: product.price,
      stock: product.stock ? product.stock.quantity : 0,
      unit: product.stock ? product.stock.unit : null,
      status: product.status
    })) : [];
    
    return {
      data: formattedProducts,
      meta: {
        total: typeof total === 'number' ? total : 0,
        page,
        limit,
        totalPages: typeof total === 'number' ? Math.ceil(total / limit) : 0
      }
    };
  } catch (error) {
    logger.error('Error getting clinic inventory items', { error });
    throw error;
  }
};

/**
 * Get clinic reports data
 * @param reportType Type of report to generate
 * @param dateRange Date range for the report
 * @param tenantId Tenant ID
 * @returns Report data
 */
export const getClinicReports = async (
  reportType: string,
  dateRange: { start: Date; end: Date },
  tenantId: string
) => {
  logger.info('Generating clinic report', {
    module: 'clinic-integration-adapter',
    function: 'getClinicReports',
    reportType,
    dateRange,
    tenantId
  });

  try {
    switch (reportType) {
      case 'prescription':
        return await getPrescriptionReport(dateRange, tenantId);
      case 'inventory':
        return await getInventoryReport(dateRange, tenantId);
      case 'patient':
        return await getPatientReport(dateRange, tenantId);
      default:
        throw new Error(`Unknown report type: ${reportType}`);
    }
  } catch (error) {
    logger.error('Error generating clinic report', { 
      error, 
      reportType, 
      dateRange 
    });
    throw error;
  }
};

/**
 * Get prescription report data
 * @param dateRange Date range for the report
 * @param tenantId Tenant ID
 * @returns Prescription report data
 */
async function getPrescriptionReport(
  dateRange: { start: Date; end: Date },
  tenantId: string
) {
  try {
    const prescriptions = await withTimeout(
      (db as any).Prescription.findAll({
        where: {
          tenantId,
          createdAt: {
            [Op.between]: [dateRange.start, dateRange.end]
          }
        },
        include: [
          {
            model: (db as any).PrescriptionItem,
            as: 'items'
          },
          {
            model: (db as any).Patient,
            as: 'patient',
            attributes: ['id', 'name']
          },
          {
            model: (db as any).User,
            as: 'doctor',
            attributes: ['id', 'name']
          }
        ]
      }),
      TIMEOUTS.MEDIUM,
      'Prescription report query timed out'
    );
    
    const formattedData = Array.isArray(prescriptions) ? prescriptions.map((prescription: any) => ({
      id: prescription.id,
      date: prescription.createdAt,
      patient: prescription.patient ? prescription.patient.name : 'Unknown',
      doctor: prescription.doctor ? prescription.doctor.name : 'Unknown',
      items: Array.isArray(prescription.items) ? prescription.items.length : 0,
      total: Array.isArray(prescription.items) ? 
        prescription.items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0) : 0
    })) : [];
    
    return {
      title: 'Prescription Report',
      dateRange,
      data: formattedData,
      summary: {
        total: formattedData.length,
        totalValue: formattedData.reduce((sum, item) => sum + item.total, 0)
      }
    };
  } catch (error) {
    logger.error('Error generating prescription report', { error, dateRange });
    throw error;
  }
}

/**
 * Get inventory report data
 * @param dateRange Date range for the report
 * @param tenantId Tenant ID
 * @returns Inventory report data
 */
async function getInventoryReport(
  dateRange: { start: Date; end: Date },
  tenantId: string
) {
  try {
    const movements = await withTimeout(
      (db as any).StockMovement.findAll({
        where: {
          tenantId,
          date: {
            [Op.between]: [dateRange.start, dateRange.end]
          }
        },
        include: [
          {
            model: (db as any).Product,
            as: 'product',
            attributes: ['id', 'name', 'sku']
          }
        ]
      }),
      TIMEOUTS.MEDIUM,
      'Inventory report query timed out'
    );
    
    const formattedData = Array.isArray(movements) ? movements.map((movement: any) => ({
      id: movement.id,
      date: movement.date,
      product: movement.product ? movement.product.name : 'Unknown',
      sku: movement.product ? movement.product.sku : 'Unknown',
      type: movement.type,
      quantity: movement.quantity,
      reference: movement.referenceNumber
    })) : [];
    
    return {
      title: 'Inventory Movement Report',
      dateRange,
      data: formattedData,
      summary: {
        total: formattedData.length,
        inflow: formattedData
          .filter(item => item.type === 'in')
          .reduce((sum, item) => sum + item.quantity, 0),
        outflow: formattedData
          .filter(item => item.type === 'out')
          .reduce((sum, item) => sum + item.quantity, 0)
      }
    };
  } catch (error) {
    logger.error('Error generating inventory report', { error, dateRange });
    throw error;
  }
}

/**
 * Get patient report data
 * @param dateRange Date range for the report
 * @param tenantId Tenant ID
 * @returns Patient report data
 */
async function getPatientReport(
  dateRange: { start: Date; end: Date },
  tenantId: string
) {
  try {
    const visits = await withTimeout(
      (db as any).Visit.findAll({
        where: {
          tenantId,
          date: {
            [Op.between]: [dateRange.start, dateRange.end]
          }
        },
        include: [
          {
            model: (db as any).Patient,
            as: 'patient',
            attributes: ['id', 'name', 'gender', 'birthDate']
          },
          {
            model: (db as any).User,
            as: 'doctor',
            attributes: ['id', 'name']
          }
        ]
      }),
      TIMEOUTS.MEDIUM,
      'Patient visit report query timed out'
    );
    
    const formattedData = Array.isArray(visits) ? visits.map((visit: any) => ({
      id: visit.id,
      date: visit.date,
      patient: visit.patient ? visit.patient.name : 'Unknown',
      gender: visit.patient ? visit.patient.gender : 'Unknown',
      age: visit.patient && visit.patient.birthDate ? 
        Math.floor((new Date().getTime() - new Date(visit.patient.birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000)) : 
        'Unknown',
      doctor: visit.doctor ? visit.doctor.name : 'Unknown',
      department: visit.departmentName,
      diagnosis: visit.diagnosisName
    })) : [];
    
    // Calculate age groups
    const ageGroups = {
      children: formattedData.filter(item => item.age !== 'Unknown' && typeof item.age === 'number' && item.age < 18).length,
      adults: formattedData.filter(item => item.age !== 'Unknown' && typeof item.age === 'number' && item.age >= 18 && item.age < 65).length,
      elderly: formattedData.filter(item => item.age !== 'Unknown' && typeof item.age === 'number' && item.age >= 65).length
    };
    
    // Calculate gender distribution
    const genderDistribution = {
      male: formattedData.filter(item => item.gender === 'male').length,
      female: formattedData.filter(item => item.gender === 'female').length,
      other: formattedData.filter(item => item.gender !== 'male' && item.gender !== 'female').length
    };
    
    return {
      title: 'Patient Visit Report',
      dateRange,
      data: formattedData,
      summary: {
        total: formattedData.length,
        ageGroups,
        genderDistribution
      }
    };
  } catch (error) {
    logger.error('Error generating patient report', { error, dateRange });
    throw error;
  }
}

export default {
  getClinicInventory,
  getClinicReports
};
