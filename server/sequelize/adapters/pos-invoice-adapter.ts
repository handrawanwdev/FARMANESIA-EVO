import { logger } from '@/server/monitoring';
import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';

// Import models dynamically to avoid import errors
let sequelize: any;
let Invoice: any;
let InvoiceItem: any;
let Prescription: any;
let Patient: any;
let Drug: any;
let Payment: any;

try {
  const models = require('../models');
  sequelize = models.sequelize;
  Invoice = models.Invoice;
  InvoiceItem = models.InvoiceItem;
  Prescription = models.Prescription;
  Patient = models.Patient;
  Drug = models.Drug;
  Payment = models.Payment;
} catch (error) {
  logger.error('Error importing models in pos-invoice-adapter:', error);
}

// Mock data untuk invoice detail (fallback)
const mockInvoiceData = {
  id: "inv-123456",
  invoiceNumber: "INV-2025-05-001",
  prescriptionId: "presc-98765",
  patientName: "Ahmad Sulaiman",
  patientId: "P-12345",
  totalAmount: 125000,
  dispensingFee: 15000,
  tax: 14000,
  grandTotal: 154000,
  status: "PENDING",
  createdAt: new Date().toISOString(),
  items: [
    {
      id: "item-001",
      name: "Paracetamol 500mg",
      quantity: 10,
      unitPrice: 5000,
      subtotal: 50000
    },
    {
      id: "item-002",
      name: "Amoxicillin 500mg",
      quantity: 15,
      unitPrice: 5000,
      subtotal: 75000
    }
  ]
};

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface InvoiceDetail {
  id: string;
  invoiceNumber: string;
  prescriptionId?: string;
  patientName: string;
  patientId: string;
  totalAmount: number;
  dispensingFee: number;
  tax: number;
  grandTotal: number;
  status: string;
  createdAt: string;
  paidAt?: string;
  paymentMethod?: string;
  items: InvoiceItem[];
  isMock?: boolean;
}

/**
 * Mendapatkan detail invoice berdasarkan ID
 * @param invoiceId ID invoice yang akan diambil
 * @param tenantId ID tenant
 * @returns Data invoice atau null jika tidak ditemukan
 */
export async function getInvoiceById(invoiceId: string, tenantId: string): Promise<InvoiceDetail | null> {
  try {
    if (!Invoice) {
      logger.error('Invoice model not available');
      return null;
    }

    // Cari invoice di database
    const invoice = await Invoice.findOne({
      where: { 
        id: invoiceId,
        tenantId: tenantId
      },
      include: [
        {
          model: InvoiceItem,
          as: 'items'
        },
        {
          model: Prescription,
          as: 'prescription',
          include: [
            {
              model: Patient,
              as: 'patient'
            }
          ]
        }
      ]
    });

    if (!invoice) {
      return null;
    }

    const invoiceData = invoice.toJSON();

    // Format data invoice untuk response
    return {
      id: invoiceData.id,
      invoiceNumber: invoiceData.invoiceNumber,
      prescriptionId: invoiceData.prescription?.id,
      patientName: invoiceData.prescription?.patient?.name || 'Unknown Patient',
      patientId: invoiceData.prescription?.patientId || 'Unknown',
      totalAmount: invoiceData.subTotal || 0,
      dispensingFee: invoiceData.serviceFee || 0,
      tax: invoiceData.taxAmount || 0,
      grandTotal: invoiceData.total || 0,
      status: invoiceData.status,
      createdAt: invoiceData.createdAt?.toISOString() || new Date().toISOString(),
      paidAt: invoiceData.paidAt ? new Date(invoiceData.paidAt).toISOString() : undefined,
      paymentMethod: invoiceData.paymentMethod,
      items: Array.isArray(invoiceData.items) ? invoiceData.items.map((item: any) => ({
        id: item.id,
        name: item.name || item.drugName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.lineTotal || item.subtotal
      })) : []
    };
  } catch (error) {
    logger.error('Error fetching invoice by ID:', error);
    return null;
  }
}

/**
 * Mengambil semua invoice untuk tenant tertentu
 * @param tenantId ID tenant
 * @param limit Batas jumlah invoice yang diambil
 * @param offset Offset untuk pagination
 * @param filters Filter tambahan (status, startDate, endDate, dll)
 * @returns Daftar invoice dan informasi pagination
 */
export async function getInvoices(
  tenantId: string,
  limit: number = 20, 
  offset: number = 0,
  filters: any = {}
): Promise<{
  invoices: InvoiceDetail[];
  total: number;
  hasMore: boolean;
  isFromMock: boolean;
}> {
  try {
    if (!Invoice) {
      logger.error('Invoice model not available');
      return {
        invoices: generateMockInvoices(5),
        total: 5,
        hasMore: false,
        isFromMock: true
      };
    }

    // Buat query conditions
    const where: any = { tenantId };

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.startDate && filters.endDate) {
      where.createdAt = {
        [Op.between]: [new Date(filters.startDate), new Date(filters.endDate)]
      };
    } else if (filters.startDate) {
      where.createdAt = {
        [Op.gte]: new Date(filters.startDate)
      };
    } else if (filters.endDate) {
      where.createdAt = {
        [Op.lte]: new Date(filters.endDate)
      };
    }

    // Jika ada filter patient
    if (filters.patientId) {
      where['$prescription.patientId$'] = filters.patientId;
    }

    // Hitung total records
    const total = await Invoice.count({ where });

    // Ambil data dengan pagination
    const invoices = await Invoice.findAll({
      where,
      include: [
        {
          model: InvoiceItem,
          as: 'items'
        },
        {
          model: Prescription,
          as: 'prescription',
          include: [
            {
              model: Patient,
              as: 'patient'
            }
          ]
        }
      ],
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    // Format data untuk response
    const formattedInvoices = invoices.map((invoice: any) => {
      const data = invoice.toJSON();
      return {
        id: data.id,
        invoiceNumber: data.invoiceNumber,
        prescriptionId: data.prescription?.id,
        patientName: data.prescription?.patient?.name || 'Unknown Patient',
        patientId: data.prescription?.patientId || 'Unknown',
        totalAmount: data.subTotal || 0,
        dispensingFee: data.serviceFee || 0,
        tax: data.taxAmount || 0,
        grandTotal: data.total || 0,
        status: data.status,
        createdAt: data.createdAt?.toISOString() || new Date().toISOString(),
        paidAt: data.paidAt ? new Date(data.paidAt).toISOString() : undefined,
        paymentMethod: data.paymentMethod,
        items: Array.isArray(data.items) ? data.items.map((item: any) => ({
          id: item.id,
          name: item.name || item.drugName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.lineTotal || item.subtotal
        })) : []
      };
    });

    return {
      invoices: formattedInvoices,
      total,
      hasMore: offset + invoices.length < total,
      isFromMock: false
    };
  } catch (error) {
    logger.error('Error fetching invoices:', error);
    
    // Return mock data as fallback
    return {
      invoices: generateMockInvoices(5),
      total: 5,
      hasMore: false,
      isFromMock: true
    };
  }
}

/**
 * Memperbarui status pembayaran invoice
 * @param invoiceId ID invoice
 * @param paymentData Data pembayaran
 * @param tenantId ID tenant
 * @param userId ID user yang memproses pembayaran
 * @returns Data invoice yang diperbarui atau null jika gagal
 */
export async function updateInvoicePayment(
  invoiceId: string,
  paymentData: {
    amount: number;
    method: string;
    reference?: string;
  },
  tenantId: string,
  userId: string
): Promise<any> {
  const transaction = await sequelize.transaction();

  try {
    if (!Invoice || !Payment) {
      logger.error('Models not available for updateInvoicePayment');
      throw new Error('Database models not available');
    }

    // Cari invoice
    const invoice = await Invoice.findOne({
      where: { 
        id: invoiceId,
        tenantId
      },
      transaction
    });

    if (!invoice) {
      await transaction.rollback();
      return null;
    }

    // Buat record pembayaran
    const payment = await Payment.create({
      id: uuidv4(),
      invoiceId,
      amount: paymentData.amount,
      method: paymentData.method,
      reference: paymentData.reference || null,
      status: 'COMPLETED',
      tenantId,
      processedBy: userId,
      processedAt: new Date()
    }, { transaction });

    // Update status invoice
    await Invoice.update({
      status: 'PAID',
      paidAt: new Date(),
      paymentMethod: paymentData.method,
      updatedAt: new Date(),
      updatedBy: userId
    }, {
      where: { id: invoiceId },
      transaction
    });

    // Jika invoice terkait dengan resep, update status resep
    if (invoice.referenceType === 'PRESCRIPTION' && invoice.referenceId) {
      await Prescription.update({
        billingStatus: 'PAID',
        updatedAt: new Date(),
        updatedBy: userId
      }, {
        where: { id: invoice.referenceId },
        transaction
      });
    }

    // Commit transaction
    await transaction.commit();

    // Ambil invoice yang sudah diupdate
    return getInvoiceById(invoiceId, tenantId);
  } catch (error) {
    // Rollback transaction
    await transaction.rollback();
    logger.error('Error updating invoice payment:', error);
    return null;
  }
}

/**
 * Generate mock invoice data untuk development/testing
 * @param count Jumlah mock invoice yang diinginkan
 * @returns Array of mock invoices
 */
export function generateMockInvoices(count: number = 1): InvoiceDetail[] {
  const invoices: InvoiceDetail[] = [];

  for (let i = 0; i < count; i++) {
    const mockData = {
      ...mockInvoiceData,
      id: `inv-${Math.floor(Math.random() * 1000000)}`,
      invoiceNumber: `INV-2025-${(i + 1).toString().padStart(3, '0')}`,
      createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(), // Stagger dates
      isMock: true
    };

    invoices.push(mockData);
  }

  return invoices;
}

/**
 * Generate mock invoice berdasarkan ID untuk development/testing
 * @param invoiceId ID invoice
 * @returns Mock invoice data
 */
export function generateMockInvoiceById(invoiceId: string): InvoiceDetail {
  return {
    ...mockInvoiceData,
    id: invoiceId,
    invoiceNumber: `INV-${invoiceId.substring(0, 6)}`,
    createdAt: new Date().toISOString(),
    isMock: true
  };
}

export default {
  getInvoiceById,
  getInvoices,
  updateInvoicePayment,
  generateMockInvoiceById,
  generateMockInvoices
};
