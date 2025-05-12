import { NextApiRequest, NextApiResponse } from 'next';
import PurchasingService from '../../../../services/purchasingService';
import { getServerSession } from 'next-auth';
import { v4 as uuidv4 } from 'uuid';

const purchasingService = new PurchasingService();

// Mock data untuk purchase orders dengan skema warna merah-oranye
const mockPurchaseOrders = [
  {
    id: 'po-001',
    poNumber: 'PO-20250412-001',
    supplierId: 'SUP-001',
    supplierName: 'PT Kimia Farma',
    orderDate: new Date('2025-04-08').toISOString(),
    expectedDelivery: new Date('2025-04-15').toISOString(),
    status: 'pending',
    statusColor: '#f97316', // Orange for pending (sesuai skema merah-oranye)
    totalAmount: 7500000,
    notes: 'Pemesanan stok obat bulanan',
    items: [
      { id: uuidv4(), productId: 'PRD-001', productName: 'Paracetamol 500mg', quantity: 1000, unitPrice: 1500, totalPrice: 1500000, uom: 'Box' },
      { id: uuidv4(), productId: 'PRD-002', productName: 'Amoxicillin 500mg', quantity: 500, unitPrice: 3000, totalPrice: 1500000, uom: 'Box' },
      { id: uuidv4(), productId: 'PRD-003', productName: 'Vitamin C 1000mg', quantity: 300, unitPrice: 5000, totalPrice: 1500000, uom: 'Strip' }
    ],
    createdBy: 'Admin',
    isPrecursor: false
  },
  {
    id: 'po-002',
    poNumber: 'PO-20250412-002',
    supplierId: 'SUP-002',
    supplierName: 'PT Medika Sejahtera',
    orderDate: new Date('2025-04-07').toISOString(),
    expectedDelivery: new Date('2025-04-14').toISOString(),
    status: 'approved',
    statusColor: '#ef4444', // Red for approved (sesuai skema merah-oranye)
    totalAmount: 9250000,
    notes: 'Pemesanan alat kesehatan',
    items: [
      { id: uuidv4(), productId: 'PRD-101', productName: 'Tensimeter Digital', quantity: 10, unitPrice: 450000, totalPrice: 4500000, uom: 'Unit' },
      { id: uuidv4(), productId: 'PRD-102', productName: 'Termometer Infrared', quantity: 15, unitPrice: 350000, totalPrice: 5250000, uom: 'Unit' }
    ],
    createdBy: 'Manager',
    isPrecursor: false
  },
  {
    id: 'po-003',
    poNumber: 'PO-20250410-003',
    supplierId: 'SUP-003',
    supplierName: 'PT Pharma Indonesia',
    orderDate: new Date('2025-04-06').toISOString(),
    expectedDelivery: new Date('2025-04-13').toISOString(),
    status: 'received',
    statusColor: '#22c55e', // Green with red-orange theme context
    totalAmount: 12500000,
    notes: 'Pesanan bulanan obat resep',
    items: [
      { id: uuidv4(), productId: 'PRD-201', productName: 'Lansoprazole 30mg', quantity: 300, unitPrice: 15000, totalPrice: 4500000, uom: 'Box' },
      { id: uuidv4(), productId: 'PRD-202', productName: 'Metformin 500mg', quantity: 500, unitPrice: 8000, totalPrice: 4000000, uom: 'Box' },
      { id: uuidv4(), productId: 'PRD-203', productName: 'Amlodipine 10mg', quantity: 250, unitPrice: 12000, totalPrice: 3000000, uom: 'Box' }
    ],
    createdBy: 'Pharmacist',
    isPrecursor: false
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate
    const session = await getServerSession(req, res);
    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const tenantId = session.user.tenantId as string;
    
    // GET - List purchase orders
    if (req.method === 'GET') {
      // Parse query parameters
      const { status, supplierId, fromDate, toDate, search } = req.query;

      const filters: any = {};
      if (status) filters.status = status;
      if (supplierId) filters.supplierId = supplierId as string;
      if (fromDate) filters.fromDate = new Date(fromDate as string);
      if (toDate) filters.toDate = new Date(toDate as string);
      if (search) filters.search = search as string;

      try {
        // Simulate random error (5% chance) untuk testing fallback
        if (Math.random() < 0.05) {
          throw new Error('Simulated database error for testing fallbacks');
        }
        
        // Try to get real data from database
        const purchaseOrders = await purchasingService.getPurchaseOrders(tenantId, filters);
        return res.status(200).json(purchaseOrders);
      } catch (dbError) {
        console.error('Error accessing database for purchase orders:', dbError);
        console.log('Falling back to mock data for purchase orders');
        
        // Filter mock data based on parameters
        let filteredOrders = [...mockPurchaseOrders];
        
        if (status) {
          filteredOrders = filteredOrders.filter(po => po.status === status);
        }
        
        if (supplierId) {
          filteredOrders = filteredOrders.filter(po => po.supplierId === supplierId);
        }
        
        if (search) {
          const searchLower = (search as string).toLowerCase();
          filteredOrders = filteredOrders.filter(po => 
            po.poNumber.toLowerCase().includes(searchLower) ||
            po.supplierName.toLowerCase().includes(searchLower)
          );
        }
        
        // Return mock data with fallback indicator
        return res.status(200).json({
          orders: filteredOrders,
          isFromMock: true,
          message: 'Using mock data due to database unavailability'
        });
      }
    }
    
    // POST - Create new purchase order
    if (req.method === 'POST') {
      const data = req.body;
      
      if (!data.supplierId || !data.items || !data.items.length) {
        return res.status(400).json({ error: 'Invalid request data. Required fields missing.' });
      }
      
      const purchaseOrder = await purchasingService.createPurchaseOrder(data, tenantId);
      return res.status(201).json(purchaseOrder);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/orders API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
