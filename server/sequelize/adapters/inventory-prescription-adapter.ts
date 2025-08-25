import { v4 as uuidv4 } from 'uuid';
import { getSequelizeConnection } from '../connection';
import { logger } from '../../monitoring';

// Use a default tenant ID for cases where one isn't provided
const DEFAULT_TENANT = 'default-tenant';

// Create a child logger specifically for this adapter
const adapterLogger = logger.child({ 
  component: 'inventory-prescription-adapter',
  service: 'database'
});

// Prescription types
export interface PrescriptionData {
  id?: string;
  patientId: string;
  doctorId: string;
  prescriptionDate?: Date;
  dispensingStatus?: string;
  items?: PrescriptionItemData[];
  notes?: string;
  tenantId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PrescriptionItemData {
  id?: string;
  prescriptionId?: string;
  drugId: string;
  quantity: number;
  dosage?: string;
  instructions?: string;
  tenantId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DrugStockData {
  id?: string;
  drugId: string;
  quantity: number;
  reserved?: number;
  expiryDate?: Date;
  batchNumber?: string;
  tenantId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface InventoryTransactionData {
  id?: string;
  drugId: string;
  quantity: number;
  transactionType: string;
  referenceId?: string;
  referenceType?: string;
  notes?: string;
  batchNumber?: string;
  tenantId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Mock data for prescriptions with sample data
const mockPrescriptions = [
  {
    id: 'prescription-1',
    patientId: 'patient-001',
    doctorId: 'doctor-001',
    prescriptionDate: new Date('2025-03-10'),
    dispensingStatus: 'PENDING',
    notes: 'Ambil setelah makan',
    tenantId: 'default-tenant',
    createdAt: new Date('2025-03-10'),
    updatedAt: new Date('2025-03-10'),
    items: [
      {
        id: 'item-1',
        prescriptionId: 'prescription-1',
        drugId: 'drug-001',
        quantity: 10,
        dosage: '3x1',
        instructions: 'Setelah makan',
        tenantId: 'default-tenant'
      }
    ],
    patient: {
      id: 'patient-001',
      name: 'Budi Santoso'
    }
  }
];

// Mock data for drug stock
const mockDrugStocks = [
  {
    id: 'stock-1',
    drugId: 'drug-001',
    quantity: 100,
    reserved: 0,
    expiryDate: new Date('2026-01-01'),
    batchNumber: 'BATCH001',
    tenantId: 'default-tenant',
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01')
  },
  {
    id: 'stock-2',
    drugId: 'drug-002',
    quantity: 50,
    reserved: 0,
    expiryDate: new Date('2026-02-01'),
    batchNumber: 'BATCH002',
    tenantId: 'default-tenant',
    createdAt: new Date('2025-01-02'),
    updatedAt: new Date('2025-01-02')
  }
];

// Mock data for inventory transactions
const mockInventoryTransactions = [
  {
    id: 'trans-1',
    drugId: 'drug-001',
    quantity: -5,
    transactionType: 'PRESCRIPTION_DISPENSING',
    referenceId: 'prescription-1',
    referenceType: 'PRESCRIPTION',
    notes: 'Obat untuk resep Budi Santoso',
    batchNumber: 'BATCH001',
    tenantId: 'default-tenant',
    createdAt: new Date('2025-03-10'),
    updatedAt: new Date('2025-03-10')
  }
];

/**
 * Get prescription by ID with patient data
 */
async function getPrescriptionById(id: string, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Retrieving prescription by ID', { id, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      const mockPrescription = mockPrescriptions.find(prescription => prescription.id === id);
      return { prescription: mockPrescription, isMock: true };
    }
    
    const Prescription = sequelize.models.Prescription;
    const Patient = sequelize.models.Patient;
    const PrescriptionItem = sequelize.models.PrescriptionItem;

    if (!Prescription || !Patient || !PrescriptionItem) {
      adapterLogger.error('Prescription or Patient or PrescriptionItem model not found in sequelize models');
      const mockPrescription = mockPrescriptions.find(prescription => prescription.id === id);
      return { prescription: mockPrescription, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Prepare query
    const query: any = { id };
    if (activeTenantId) {
      query.tenantId = activeTenantId;
    }

    // Query with timeout
    const prescription = await Promise.race<any>([
      Prescription.findOne({
        where: query,
        include: [
          { model: Patient, as: 'patient' },
          { model: PrescriptionItem, as: 'items' }
        ]
      }),
      timeoutPromise
    ]);

    if (!prescription) {
      adapterLogger.warn('Prescription not found', { id, tenantId: activeTenantId });
      return { prescription: null, isMock: false };
    }

    adapterLogger.info('Successfully retrieved prescription', { id, tenantId: activeTenantId });
    return { prescription: prescription.get({ plain: true }), isMock: false };
  } catch (error) {
    adapterLogger.error('Error retrieving prescription by ID:', error);
    const mockPrescription = mockPrescriptions.find(prescription => prescription.id === id);
    return { prescription: mockPrescription, isMock: true };
  }
}

/**
 * Find drug stock with available quantity
 */
async function findDrugStock(drugId: string, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Finding drug stock', { drugId, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, drugId });
      const mockStock = mockDrugStocks.find(stock => stock.drugId === drugId);
      return { drugStock: mockStock, isMock: true };
    }
    
    const DrugStock = sequelize.models.DrugStock;

    if (!DrugStock) {
      adapterLogger.error('DrugStock model not found in sequelize models');
      const mockStock = mockDrugStocks.find(stock => stock.drugId === drugId);
      return { drugStock: mockStock, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Prepare query for unexpired stock with available quantity
    const query: any = { 
      drugId,
      expiryDate: { $gt: new Date() }, // Not expired
      quantity: { $gt: 0 } // Has available quantity
    };
    
    if (activeTenantId) {
      query.tenantId = activeTenantId;
    }

    // Query with timeout
    const drugStock = await Promise.race<any>([
      DrugStock.findOne({
        where: query,
        order: [['expiryDate', 'ASC']] // Get closest to expiry first
      }),
      timeoutPromise
    ]);

    if (!drugStock) {
      adapterLogger.warn('Drug stock not found or insufficient', { drugId, tenantId: activeTenantId });
      return { drugStock: null, isMock: false };
    }

    adapterLogger.info('Successfully found drug stock', { 
      drugId, 
      stockId: drugStock.id, 
      quantity: drugStock.quantity, 
      tenantId: activeTenantId 
    });
    return { drugStock: drugStock.get({ plain: true }), isMock: false };
  } catch (error) {
    adapterLogger.error('Error finding drug stock:', error);
    const mockStock = mockDrugStocks.find(stock => stock.drugId === drugId);
    return { drugStock: mockStock, isMock: true };
  }
}

/**
 * Update drug stock (reserve or deduct quantity)
 */
async function updateDrugStock(id: string, data: Partial<DrugStockData>, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Updating drug stock', { id, tenantId: activeTenantId, data });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      // Update mock data
      const index = mockDrugStocks.findIndex(stock => stock.id === id);
      if (index === -1) {
        return { success: false, isMock: true, error: 'Drug stock not found' };
      }

      const updatedStock = {
        ...mockDrugStocks[index],
        ...data,
        updatedAt: new Date()
      };
      mockDrugStocks[index] = updatedStock;
      return { data: updatedStock, isMock: true };
    }
    
    const DrugStock = sequelize.models.DrugStock;

    if (!DrugStock) {
      adapterLogger.error('DrugStock model not found in sequelize models');
      // Update mock data
      const index = mockDrugStocks.findIndex(stock => stock.id === id);
      if (index === -1) {
        return { success: false, isMock: true, error: 'Drug stock not found' };
      }

      const updatedStock = {
        ...mockDrugStocks[index],
        ...data,
        updatedAt: new Date()
      };
      mockDrugStocks[index] = updatedStock;
      return { data: updatedStock, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Prepare query
    const query: any = { id };
    if (activeTenantId) {
      query.tenantId = activeTenantId;
    }

    // Update with timeout
    const [updateCount, updatedStocks] = await Promise.race<[number, any[]]>([
      DrugStock.update(data, {
        where: query,
        returning: true
      }),
      timeoutPromise
    ]);

    if (updateCount === 0) {
      adapterLogger.warn('No drug stock found to update', { id, tenantId: activeTenantId });
      return { success: false, error: 'Drug stock not found' };
    }

    adapterLogger.info('Successfully updated drug stock', { id, tenantId: activeTenantId });
    return { data: updatedStocks[0], isMock: false };
  } catch (error) {
    adapterLogger.error('Error updating drug stock:', error);
    // Update mock data
    const index = mockDrugStocks.findIndex(stock => stock.id === id);
    if (index === -1) {
      return { success: false, isMock: true, error: 'Drug stock not found' };
    }

    const updatedStock = {
      ...mockDrugStocks[index],
      ...data,
      updatedAt: new Date()
    };
    mockDrugStocks[index] = updatedStock;
    return { data: updatedStock, isMock: true };
  }
}

/**
 * Create inventory transaction log
 */
async function createInventoryTransaction(data: InventoryTransactionData, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Creating inventory transaction', { 
    drugId: data.drugId, 
    quantity: data.quantity,
    tenantId: activeTenantId 
  });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId });
      const mockTransaction = {
        id: uuidv4(),
        ...data,
        tenantId: activeTenantId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockInventoryTransactions.push(mockTransaction);
      return { data: mockTransaction, isMock: true };
    }
    
    const InventoryTransaction = sequelize.models.InventoryTransaction;

    if (!InventoryTransaction) {
      adapterLogger.error('InventoryTransaction model not found in sequelize models');
      const mockTransaction = {
        id: uuidv4(),
        ...data,
        tenantId: activeTenantId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockInventoryTransactions.push(mockTransaction);
      return { data: mockTransaction, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Add tenant ID and unique ID if not provided
    const transactionData = {
      ...data,
      id: data.id || uuidv4(),
      tenantId: activeTenantId
    };

    // Create with timeout
    const result = await Promise.race<any>([
      InventoryTransaction.create(transactionData),
      timeoutPromise
    ]);

    adapterLogger.info('Successfully created inventory transaction', { 
      id: result.id, 
      drugId: result.drugId,
      quantity: result.quantity,
      tenantId: activeTenantId 
    });

    return { data: result.get({ plain: true }), isMock: false };
  } catch (error) {
    adapterLogger.error('Error creating inventory transaction:', error);
    const mockTransaction = {
      id: uuidv4(),
      ...data,
      tenantId: activeTenantId,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    mockInventoryTransactions.push(mockTransaction);
    return { data: mockTransaction, isMock: true };
  }
}

/**
 * Update prescription status
 */
async function updatePrescriptionStatus(id: string, status: string, tenantId?: string) {
  const activeTenantId = tenantId || DEFAULT_TENANT;
  adapterLogger.info('Updating prescription status', { id, status, tenantId: activeTenantId });
  
  try {
    // Get the Sequelize connection for this tenant
    const sequelize = await getSequelizeConnection(activeTenantId);
    
    if (!sequelize) {
      adapterLogger.error('Failed to get Sequelize connection', { tenantId: activeTenantId, id });
      // Update mock data
      const index = mockPrescriptions.findIndex(prescription => prescription.id === id);
      if (index === -1) {
        return { success: false, isMock: true, error: 'Prescription not found' };
      }

      const updatedPrescription = {
        ...mockPrescriptions[index],
        dispensingStatus: status,
        updatedAt: new Date()
      };
      mockPrescriptions[index] = updatedPrescription;
      return { data: updatedPrescription, isMock: true };
    }
    
    const Prescription = sequelize.models.Prescription;

    if (!Prescription) {
      adapterLogger.error('Prescription model not found in sequelize models');
      // Update mock data
      const index = mockPrescriptions.findIndex(prescription => prescription.id === id);
      if (index === -1) {
        return { success: false, isMock: true, error: 'Prescription not found' };
      }

      const updatedPrescription = {
        ...mockPrescriptions[index],
        dispensingStatus: status,
        updatedAt: new Date()
      };
      mockPrescriptions[index] = updatedPrescription;
      return { data: updatedPrescription, isMock: true };
    }

    // Set timeout promise (5 seconds)
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );

    // Prepare query
    const query: any = { id };
    if (activeTenantId) {
      query.tenantId = activeTenantId;
    }

    // Update with timeout
    const [updateCount, updatedPrescriptions] = await Promise.race<[number, any[]]>([
      Prescription.update(
        { dispensingStatus: status },
        {
          where: query,
          returning: true
        }
      ),
      timeoutPromise
    ]);

    if (updateCount === 0) {
      adapterLogger.warn('No prescription found to update', { id, tenantId: activeTenantId });
      return { success: false, error: 'Prescription not found' };
    }

    adapterLogger.info('Successfully updated prescription status', { 
      id, 
      status,
      tenantId: activeTenantId 
    });
    return { data: updatedPrescriptions[0], isMock: false };
  } catch (error) {
    adapterLogger.error('Error updating prescription status:', error);
    // Update mock data
    const index = mockPrescriptions.findIndex(prescription => prescription.id === id);
    if (index === -1) {
      return { success: false, isMock: true, error: 'Prescription not found' };
    }

    const updatedPrescription = {
      ...mockPrescriptions[index],
      dispensingStatus: status,
      updatedAt: new Date()
    };
    mockPrescriptions[index] = updatedPrescription;
    return { data: updatedPrescription, isMock: true };
  }
}

export default {
  getPrescriptionById,
  findDrugStock,
  updateDrugStock,
  createInventoryTransaction,
  updatePrescriptionStatus
};
