import type { NextApiRequest, NextApiResponse } from 'next';

// Type definitions
export interface PaymentHistory {
  id: string;
  date: string;
  amount: number;
  method: string;
  receivedBy: string;
  reference: string;
}

export interface InventoryReceipt {
  id: string;
  receiptNumber: string;
  date: string;
  receivedBy: string;
  notes: string;
}

export interface InvoiceItem {
  id: number;
  product: string;
  quantity: number;
  price: number;
  total: number;
  received?: number;
}

export interface Invoice {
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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{invoices: Invoice[]} | { error: string } | { success: boolean, message: string, invoice?: any }>
) {
  const { method } = req;
  
  switch (method) {
    case 'GET':
      try {
        // Get query parameters for filtering
        const { 
          status, 
          supplier, 
          type, 
          paymentStatus, 
          inventoryStatus,
          search,
          startDate,
          endDate,
          sortBy = 'date',
          sortOrder = 'desc'
        } = req.query;
        
        let filteredInvoices = [...mockInvoices];
        
        // Apply filters
        if (status) {
          filteredInvoices = filteredInvoices.filter(invoice => invoice.status === status);
        }
        
        if (supplier) {
          filteredInvoices = filteredInvoices.filter(invoice => 
            invoice.supplier.toLowerCase().includes(String(supplier).toLowerCase()));
        }
        
        if (type) {
          filteredInvoices = filteredInvoices.filter(invoice => invoice.type === type);
        }
        
        if (paymentStatus) {
          filteredInvoices = filteredInvoices.filter(invoice => invoice.paymentStatus === paymentStatus);
        }
        
        if (inventoryStatus) {
          filteredInvoices = filteredInvoices.filter(invoice => invoice.inventoryStatus === inventoryStatus);
        }
        
        if (search) {
          const searchTerm = String(search).toLowerCase();
          filteredInvoices = filteredInvoices.filter(invoice => 
            invoice.id.toLowerCase().includes(searchTerm) ||
            invoice.supplier.toLowerCase().includes(searchTerm) ||
            (invoice.purchaseOrder && invoice.purchaseOrder.toLowerCase().includes(searchTerm))
          );
        }
        
        if (startDate && endDate) {
          const start = new Date(String(startDate));
          const end = new Date(String(endDate));
          
          filteredInvoices = filteredInvoices.filter(invoice => {
            const invoiceDate = new Date(invoice.date);
            return invoiceDate >= start && invoiceDate <= end;
          });
        }
        
        // Apply sorting
        filteredInvoices.sort((a, b) => {
          const sortField = String(sortBy);
          
          if (sortField === 'date') {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            
            return sortOrder === 'asc' ? 
              dateA.getTime() - dateB.getTime() : 
              dateB.getTime() - dateA.getTime();
          }
          
          if (sortField === 'dueDate') {
            const dueDateA = new Date(a.dueDate);
            const dueDateB = new Date(b.dueDate);
            
            return sortOrder === 'asc' ? 
              dueDateA.getTime() - dueDateB.getTime() : 
              dueDateB.getTime() - dueDateA.getTime();
          }
          
          if (sortField === 'amount') {
            return sortOrder === 'asc' ? 
              a.amount - b.amount : 
              b.amount - a.amount;
          }
          
          if (sortField === 'supplier') {
            return sortOrder === 'asc' ? 
              a.supplier.localeCompare(b.supplier) : 
              b.supplier.localeCompare(a.supplier);
          }
          
          return 0;
        });
        
        res.status(200).json({ invoices: filteredInvoices });
      } catch (error) {
        console.error('Error fetching invoices:', error);
        res.status(500).json({ error: 'Failed to fetch invoices' });
      }
      break;
      
    case 'POST':
      try {
        const {
          supplierName,
          supplierAddress,
          supplierPhone,
          invoiceNumber,
          invoiceDate,
          dueDate,
          purchaseOrder,
          notes,
          items,
          subtotal,
          tax,
          discount,
          total
        } = req.body;

        // Validation
        if (!supplierName || !invoiceDate || !dueDate || !items || items.length === 0) {
          return res.status(400).json({ 
            success: false,
            error: 'Missing required fields: supplierName, invoiceDate, dueDate, and items are required' 
          });
        }

        // Validate items
        for (const item of items) {
          if (!item.productName || !item.quantity || !item.unitPrice) {
            return res.status(400).json({ 
              success: false,
              error: 'Each item must have productName, quantity, and unitPrice' 
            });
          }
        }

        // Generate new invoice ID
        const newInvoiceId = `INV-${new Date().getFullYear()}-${String(mockInvoices.length + 1).padStart(3, '0')}`;
        
        // Create new invoice object
        const newInvoice: Invoice = {
          id: newInvoiceId,
          supplier: supplierName,
          date: new Date(invoiceDate).toLocaleDateString('id-ID', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric' 
          }),
          dueDate: new Date(dueDate).toLocaleDateString('id-ID', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric' 
          }),
          amount: total || 0,
          status: "processing",
          type: "supplier",
          paymentStatus: "pending",
          totalPaid: 0,
          remainingAmount: total || 0,
          purchaseOrder: purchaseOrder || null,
          paymentHistory: [],
          items: items.map((item: any, index: number) => ({
            id: index + 1,
            product: item.productName,
            quantity: item.quantity,
            price: item.unitPrice,
            total: item.total || (item.quantity * item.unitPrice),
            received: 0
          })),
          inventoryStatus: "pending",
          inventoryReceipts: []
        };

        // Add to mock data (in real app, this would save to database)
        mockInvoices.unshift(newInvoice);

        console.log('New invoice created:', {
          id: newInvoiceId,
          supplier: supplierName,
          amount: total,
          itemCount: items.length
        });

        res.status(201).json({
          success: true,
          message: 'Invoice created successfully',
          invoice: newInvoice
        });
      } catch (error) {
        console.error('Error creating invoice:', error);
        res.status(500).json({ 
          success: false,
          error: 'Failed to create invoice' 
        });
      }
      break;
      
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
