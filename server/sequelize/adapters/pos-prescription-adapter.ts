import { logger } from '@/server/monitoring';
import { Op, Transaction as SequelizeTransaction } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

// Import models dynamically to avoid import errors
let sequelize: any;
let Prescription: any;
let Invoice: any;
let Drug: any;
let Patient: any;
let Doctor: any;
let User: any;

try {
  const models = require('../models');
  sequelize = models.sequelize;
  Prescription = models.Prescription;
  Invoice = models.Invoice;
  Drug = models.Drug;
  Patient = models.Patient;
  Doctor = models.Doctor;
  User = models.User;
} catch (error) {
  logger.error('Error importing models in pos-prescription-adapter:', error);
}

// Biaya peracikan resep default
const DEFAULT_PRESCRIPTION_FEE = 10000;

// Mock data untuk harga obat (fallback)
const mockDrugPrices: Record<string, { price: number; name: string }> = {
  'DRUG001': { price: 5000, name: 'Paracetamol 500mg' },
  'DRUG002': { price: 15000, name: 'Amoxicillin 500mg' },
  'DRUG003': { price: 20000, name: 'Omeprazole 20mg' },
  'DRUG004': { price: 8000, name: 'Cetirizine 10mg' },
  'DRUG005': { price: 12000, name: 'Amlodipine 5mg' },
  'DRUG006': { price: 14000, name: 'Metformin 500mg' },
  'DRUG007': { price: 7000, name: 'Ibuprofen 400mg' },
  'DRUG008': { price: 3000, name: 'Vitamin C 500mg' },
  'DRUG009': { price: 25000, name: 'Paracetamol Syrup 120mg/5ml' },
  'DRUG010': { price: 10000, name: 'Ambroxol 30mg' }
};

export interface LineItem {
  itemId: string;
  itemType: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  description?: string;
}

export interface InvoiceResult {
  id: string;
  invoiceNumber: string;
  patientId: string;
  referenceId: string;
  referenceType: string;
  status: string;
  subTotal: number;
  taxAmount: number;
  taxRate: number;
  total: number;
  lineItems: LineItem[];
  createdBy: string;
  createdAt: string | Date;
  dueDate: string | Date;
  isMock?: boolean;
}

/**
 * Mengambil detail resep berdasarkan ID
 * @param prescriptionId ID resep yang akan diambil
 * @param tenantId ID tenant
 * @returns Data resep atau null jika tidak ditemukan
 */
export async function getPrescriptionById(prescriptionId: string, tenantId: string): Promise<any> {
  try {
    if (!Prescription) {
      logger.error('Prescription model not available');
      return null;
    }

    // Cari resep di database
    const prescription = await Prescription.findOne({
      where: { 
        id: prescriptionId,
        tenantId: tenantId
      },
      include: [
        {
          model: Patient,
          as: 'patient',
          attributes: ['id', 'name', 'phone', 'email']
        },
        {
          model: Doctor,
          as: 'doctor',
          attributes: ['id', 'name', 'specialization']
        }
      ]
    });

    if (!prescription) {
      return null;
    }

    return prescription.toJSON();
  } catch (error) {
    logger.error('Error fetching prescription by ID:', error);
    return null;
  }
}

/**
 * Memeriksa apakah invoice untuk resep sudah pernah dibuat
 * @param prescriptionId ID resep
 * @param tenantId ID tenant
 * @returns Data invoice jika ditemukan, null jika belum ada
 */
export async function checkExistingInvoice(prescriptionId: string, tenantId: string): Promise<any> {
  try {
    if (!Invoice) {
      logger.error('Invoice model not available');
      return null;
    }

    const existingInvoice = await Invoice.findOne({
      where: {
        referenceId: prescriptionId,
        referenceType: 'PRESCRIPTION',
        tenantId: tenantId
      }
    });

    if (!existingInvoice) {
      return null;
    }

    return existingInvoice.toJSON();
  } catch (error) {
    logger.error('Error checking existing invoice:', error);
    return null;
  }
}

/**
 * Membuat invoice untuk resep yang sudah diracik
 * @param prescription Data resep
 * @param userId ID user yang membuat invoice
 * @param tenantId ID tenant
 * @returns Data invoice yang dibuat
 */
export async function createPrescriptionInvoice(
  prescription: any,
  userId: string,
  tenantId: string
): Promise<InvoiceResult> {
  const t = await sequelize.transaction();

  try {
    if (!Invoice || !Prescription) {
      logger.error('Models not available for createPrescriptionInvoice');
      throw new Error('Database models not available');
    }

    // Hitung total harga
    let subTotal = 0;
    const lineItems: LineItem[] = [];
    
    // Tambahkan biaya obat-obatan
    for (const item of prescription.items) {
      let drug;
      try {
        // Ambil harga obat dari database
        drug = await Drug.findOne({
          where: { id: item.drugId, tenantId },
          attributes: ['price', 'name']
        });
      } catch (error) {
        logger.error(`Error fetching drug ${item.drugId}:`, error);
      }
      
      const itemPrice = drug ? drug.price : (mockDrugPrices[item.drugId]?.price || 0);
      const itemName = drug ? drug.name : (mockDrugPrices[item.drugId]?.name || item.drugName);
      const lineTotal = itemPrice * item.quantity;
      
      subTotal += lineTotal;
      
      lineItems.push({
        itemId: item.drugId,
        itemType: 'DRUG',
        name: itemName,
        quantity: item.quantity,
        unitPrice: itemPrice,
        lineTotal: lineTotal,
        description: item.instructions || ''
      });
    }
    
    // Tambahkan biaya peracikan resep
    subTotal += DEFAULT_PRESCRIPTION_FEE;
    lineItems.push({
      itemId: 'FEE-PRESCRIPTION',
      itemType: 'SERVICE',
      name: 'Biaya Peracikan Resep',
      quantity: 1,
      unitPrice: DEFAULT_PRESCRIPTION_FEE,
      lineTotal: DEFAULT_PRESCRIPTION_FEE,
      description: 'Biaya jasa peracikan obat'
    });
    
    // Hitung pajak (10%)
    const taxRate = 0.1;
    const taxAmount = Math.round(subTotal * taxRate);
    const total = subTotal + taxAmount;
    
    // Generate nomor invoice unik
    const invoiceNumber = `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`;
    
    // Buat invoice baru
    const invoice = await Invoice.create({
      id: uuidv4(),
      invoiceNumber,
      patientId: prescription.patient.id,
      referenceId: prescription.id,
      referenceType: 'PRESCRIPTION',
      status: 'PENDING',
      subTotal,
      taxAmount,
      taxRate,
      total,
      lineItems: JSON.stringify(lineItems),
      createdBy: userId,
      createdAt: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 hari setelah invoice dibuat
      tenantId
    }, { transaction: t });
    
    // Update resep untuk menandai sudah dibuatkan invoice
    await Prescription.update({
      billingStatus: 'INVOICED',
      updatedAt: new Date(),
      updatedBy: userId
    }, {
      where: { id: prescription.id },
      transaction: t
    });
    
    // Commit transaction
    await t.commit();
    
    return {
      ...invoice.toJSON(),
      lineItems
    };
  } catch (error) {
    // Rollback transaction pada error
    await t.rollback();
    
    logger.error('Error creating prescription invoice:', error);
    
    // Return mock invoice sebagai fallback
    return {
      id: uuidv4(),
      invoiceNumber: `INV-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`,
      patientId: prescription.patient?.id || 'unknown',
      referenceId: prescription.id,
      referenceType: 'PRESCRIPTION',
      status: 'PENDING',
      subTotal: 0,
      taxAmount: 0,
      taxRate: 0.1,
      total: 0,
      lineItems: [],
      createdBy: userId,
      createdAt: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      isMock: true
    };
  }
}

/**
 * Generate mock prescription data untuk development/testing
 * @param prescriptionId ID resep untuk testing
 * @returns Mock data resep
 */
export function generateMockPrescription(prescriptionId: string): any {
  if (prescriptionId === 'PRESC001') {
    return {
      id: 'PRESC001',
      status: 'ACTIVE',
      dispensingStatus: 'COMPLETED',
      items: [
        {
          drugId: 'DRUG001',
          drugName: 'Paracetamol 500mg',
          quantity: 10
        },
        {
          drugId: 'DRUG003',
          drugName: 'Omeprazole 20mg',
          quantity: 10
        }
      ],
      patient: {
        id: 'PAT001',
        name: 'Ahmad Santoso',
        phone: '+6281234567890',
        email: 'ahmad@example.com'
      },
      doctor: {
        id: 'DOC001',
        name: 'Budi Prakoso',
        specialization: 'Sp.PD'
      }
    };
  }
  
  // Default mock prescription
  return {
    id: prescriptionId,
    status: 'ACTIVE',
    dispensingStatus: 'COMPLETED',
    items: [
      {
        drugId: 'DRUG002',
        drugName: 'Amoxicillin 500mg',
        quantity: 15
      }
    ],
    patient: {
      id: 'PAT999',
      name: 'Test Patient',
      phone: '+628111111111',
      email: 'test@example.com'
    },
    doctor: {
      id: 'DOC999',
      name: 'Test Doctor',
      specialization: 'Umum'
    }
  };
}

export default {
  getPrescriptionById,
  checkExistingInvoice,
  createPrescriptionInvoice,
  generateMockPrescription
};
