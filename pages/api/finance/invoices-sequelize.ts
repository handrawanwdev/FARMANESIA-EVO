import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Finance Invoices API - Implementasi Sequelize
 * Menyediakan data invoice dan status pembayaran
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Pastikan request memiliki tenantId (dari session)
  const tenantId = (session?.user as any)?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }
  
  try {
    // Import adapter functions
    const {
      getInvoices,
      getInvoiceById,
      createInvoice,
      updateInvoice,
      deleteInvoice,
      recordInvoicePayment
    } = require('../../../server/sequelize/adapters/finance-adapter');
    
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        // Check if specific invoice is requested
        const invoiceId = req.query.id as string;
        
        if (invoiceId) {
          // Get specific invoice by ID
          const invoice = await getInvoiceById(invoiceId, tenantId);
          
          if (!invoice) {
            return res.status(404).json({
              success: false,
              error: 'Invoice not found'
            });
          }
          
          return res.status(200).json({
            success: true,
            data: invoice,
            theme: {
              primary: '#ef4444',    // Merah
              secondary: '#f97316',  // Oranye
              gradient: 'from-red-600 to-orange-500'
            }
          });
        }
        
        // Get invoices dengan pagination dan filter
        const limit = parseInt(req.query.limit as string) || 10;
        const offset = parseInt(req.query.offset as string) || 0;
        const filters = {
          ...req.query,
          // Add specific filters like supplier, status, etc.
        };
        
        const invoices = await getInvoices(tenantId, limit, offset, filters);
        
        return res.status(200).json({
          success: true,
          data: invoices,
          theme: {
            primary: '#ef4444',    // Merah
            secondary: '#f97316',  // Oranye
            gradient: 'from-red-600 to-orange-500'
          }
        });
      
      case 'POST':
        // Pastikan user memiliki izin untuk membuat invoice
        if (!['ADMIN', 'MANAGER', 'FINANCE'].includes((session.user as any).role)) {
          return res.status(403).json({
            success: false,
            error: 'Forbidden: You do not have permission to create invoices'
          });
        }
        
        // Check if this is a payment request
        if (req.body.action === 'record-payment') {
          const { invoiceId, amount, method, reference, date } = req.body;
          
          if (!invoiceId || !amount || !method) {
            return res.status(400).json({
              success: false,
              error: 'Required fields missing: invoiceId, amount, method'
            });
          }
          
          const paymentResult = await recordInvoicePayment(
            invoiceId,
            {
              amount,
              method,
              reference,
              date: date ? new Date(date) : new Date(),
              receivedBy: (session.user as any).id
            },
            tenantId
          );
          
          return res.status(200).json({
            success: true,
            data: paymentResult,
            message: 'Payment recorded successfully'
          });
        }
        
        // Handle normal invoice creation
        const { supplier, dueDate, items } = req.body;
        
        if (!supplier || !dueDate || !items || !items.length) {
          return res.status(400).json({
            success: false,
            error: 'Required fields missing: supplier, dueDate, items'
          });
        }
        
        // Buat invoice baru
        const invoiceData = {
          ...req.body,
          tenantId,
          date: new Date(),
          status: 'processing',
          paymentStatus: 'pending',
          createdBy: (session.user as any).id
        };
        
        const newInvoice = await createInvoice(invoiceData);
        
        return res.status(201).json({
          success: true,
          data: newInvoice,
          message: 'Invoice created successfully'
        });
      
      case 'PUT':
        // Update invoice
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Invoice ID is required'
          });
        }
        
        const updatedInvoice = await updateInvoice(
          id,
          req.body,
          (session.user as any).id,
          tenantId
        );
        
        return res.status(200).json({
          success: true,
          data: updatedInvoice,
          message: 'Invoice updated successfully'
        });
      
      case 'DELETE':
        const deleteId = req.query.id as string;
        
        if (!deleteId) {
          return res.status(400).json({
            success: false,
            error: 'Invoice ID is required'
          });
        }
        
        const deleteResult = await deleteInvoice(deleteId, tenantId);
        
        return res.status(200).json({
          success: true,
          data: deleteResult,
          message: 'Invoice deleted successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in finance invoices API:', error);
    
    // Fallback ke mock data untuk GET requests jika database gagal
    if (req.method === 'GET') {
      return res.status(200).json({
        success: true,
        data: generateMockData(),
        isLive: false,
        message: 'Using mock data due to database error',
        theme: {
          primary: '#ef4444',    // Merah
          secondary: '#f97316',  // Oranye
          gradient: 'from-red-600 to-orange-500'
        }
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message
    });
  }
}

/**
 * Generate mock data untuk fallback
 */
function generateMockData() {
  // Type definitions for mock data
  interface PaymentHistory {
    id: string;
    date: string;
    amount: number;
    method: string;
    receivedBy: string;
    reference: string;
  }

  interface InventoryReceipt {
    id: string;
    receiptNumber: string;
    date: string;
    receivedBy: string;
    notes: string;
  }

  interface InvoiceItem {
    id: number;
    product: string;
    quantity: number;
    price: number;
    total: number;
    received?: number;
  }

  interface Invoice {
    id: string;
    supplier: string;
    date: string;
    dueDate: string;
    amount: number;
    status: string;
    type: string;
    paymentStatus: string;
    totalPaid: number;
    remainingAmount: number;
    purchaseOrder: string | null;
    paymentHistory: PaymentHistory[];
    items: InvoiceItem[];
    inventoryStatus: string;
    inventoryReceipts: InventoryReceipt[];
  }

  // Mock data for invoices
  const mockInvoices: Invoice[] = [
    {
      id: "INV-2025-001",
      supplier: "PT. Pharma Utama",
      date: "15 Mar 2025",
      dueDate: "30 Mar 2025",
      amount: 7500000,
      status: "pending",
      type: "supplier",
      paymentStatus: "partial",
      totalPaid: 3500000,
      remainingAmount: 4000000,
      paymentHistory: [
        { 
          id: "PAY-001", 
          date: "20 Mar 2025", 
          amount: 2000000, 
          method: "transfer", 
          receivedBy: "Ahmad Riyadi",
          reference: "TRX-87654321" 
        },
        { 
          id: "PAY-002", 
          date: "25 Mar 2025", 
          amount: 1500000, 
          method: "cash", 
          receivedBy: "Budi Santoso",
          reference: "CASH-98765" 
        }
      ],
      purchaseOrder: "PO-2025-001",
      items: [
        { id: 1, product: "Paracetamol 500mg", quantity: 1000, price: 2500, total: 2500000, received: 1000 },
        { id: 2, product: "Amoxicillin 500mg", quantity: 500, price: 5000, total: 2500000, received: 500 },
        { id: 3, product: "Vitamin C 1000mg", quantity: 500, price: 5000, total: 2500000, received: 500 }
      ],
      inventoryStatus: "complete",
      inventoryReceipts: [
        {
          id: "RCV-001",
          receiptNumber: "GRN-2025-001",
          date: "16 Mar 2025",
          receivedBy: "Rahmat Hidayat",
          notes: "Semua barang diterima dalam kondisi baik"
        }
      ]
    },
    {
      id: "INV-2025-002",
      supplier: "PT. Medi Solution",
      date: "18 Mar 2025",
      dueDate: "02 Apr 2025",
      amount: 12000000,
      status: "confirmed",
      type: "supplier",
      paymentStatus: "pending",
      totalPaid: 0,
      remainingAmount: 12000000,
      purchaseOrder: "PO-2025-002",
      paymentHistory: [],
      items: [
        { id: 1, product: "Blood Pressure Monitor", quantity: 10, price: 350000, total: 3500000, received: 10 },
        { id: 2, product: "Thermometer Digital", quantity: 50, price: 85000, total: 4250000, received: 50 },
        { id: 3, product: "Stethoscope", quantity: 15, price: 250000, total: 3750000, received: 15 },
        { id: 4, product: "Face Mask KN95", quantity: 500, price: 1000, total: 500000, received: 500 }
      ],
      inventoryStatus: "complete",
      inventoryReceipts: [
        {
          id: "RCV-002",
          receiptNumber: "GRN-2025-002",
          date: "20 Mar 2025",
          receivedBy: "Dewi Puspita",
          notes: "Semua barang diterima dengan baik"
        }
      ]
    },
    {
      id: "INV-2025-003",
      supplier: "PT. Lab Diagnostik",
      date: "22 Mar 2025",
      dueDate: "06 Apr 2025",
      amount: 15750000,
      status: "overdue",
      type: "supplier",
      paymentStatus: "pending",
      totalPaid: 0,
      remainingAmount: 15750000,
      purchaseOrder: "PO-2025-003",
      paymentHistory: [],
      items: [
        { id: 1, product: "Rapid Test Covid-19", quantity: 100, price: 75000, total: 7500000, received: 100 },
        { id: 2, product: "Glucose Test Strips", quantity: 500, price: 3500, total: 1750000, received: 500 },
        { id: 3, product: "Urine Test Strips", quantity: 500, price: 3000, total: 1500000, received: 500 },
        { id: 4, product: "Cholesterol Test Kit", quantity: 100, price: 50000, total: 5000000, received: 100 }
      ],
      inventoryStatus: "complete",
      inventoryReceipts: [
        {
          id: "RCV-003",
          receiptNumber: "GRN-2025-003",
          date: "23 Mar 2025",
          receivedBy: "Siti Aminah",
          notes: "Pengiriman lengkap dan tepat waktu"
        }
      ]
    },
    {
      id: "INV-2025-004",
      supplier: "PT. Herbal Nusantara",
      date: "25 Mar 2025",
      dueDate: "09 Apr 2025",
      amount: 8500000,
      status: "processing",
      type: "supplier",
      paymentStatus: "pending",
      totalPaid: 0,
      remainingAmount: 8500000,
      purchaseOrder: "PO-2025-004",
      paymentHistory: [],
      items: [
        { id: 1, product: "Madu Royal Jelly", quantity: 50, price: 85000, total: 4250000, received: 0 },
        { id: 2, product: "Sari Kunyit Plus", quantity: 100, price: 25000, total: 2500000, received: 0 },
        { id: 3, product: "Ekstrak Daun Sirsak", quantity: 50, price: 35000, total: 1750000, received: 0 }
      ],
      inventoryStatus: "pending",
      inventoryReceipts: []
    },
    {
      id: "INV-2025-005",
      supplier: "PT. Beauty Pharma",
      date: "28 Mar 2025",
      dueDate: "12 Apr 2025",
      amount: 9250000,
      status: "processing",
      type: "supplier",
      paymentStatus: "pending",
      totalPaid: 0,
      remainingAmount: 9250000,
      purchaseOrder: "PO-2025-005",
      paymentHistory: [],
      items: [
        { id: 1, product: "Face Wash", quantity: 100, price: 35000, total: 3500000, received: 0 },
        { id: 2, product: "Moisturizer", quantity: 75, price: 45000, total: 3375000, received: 0 },
        { id: 3, product: "Sunscreen SPF50", quantity: 50, price: 47500, total: 2375000, received: 0 }
      ],
      inventoryStatus: "pending",
      inventoryReceipts: []
    }
  ];

  return mockInvoices;
}
