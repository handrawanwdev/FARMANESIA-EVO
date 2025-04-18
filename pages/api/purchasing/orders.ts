import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';

// Sample purchase orders data with red-orange theme for status indicators
const purchaseOrders = [
  {
    id: 'PO-20250410-001',
    reference: 'PO/2025/04/001',
    supplierId: 'S001',
    supplierName: 'PT Pharma Indonesia',
    branchId: 'BR-001',
    branchName: 'Apotek Pusat - Jakarta',
    orderDate: '2025-04-10',
    expectedDeliveryDate: '2025-04-15',
    actualDeliveryDate: '2025-04-15',
    status: 'delivered',
    statusColor: '#16a34a', // Green for delivered
    subtotal: 12500000,
    tax: 1250000,
    discount: 500000,
    total: 13250000,
    paymentStatus: 'paid',
    paymentStatusColor: '#ef4444', // Red for payment status
    paymentMethod: 'bank_transfer',
    paymentDate: '2025-04-20',
    notes: 'Pembelian rutin bulanan',
    createdBy: 'admin@farmanesia.com',
    updatedBy: 'admin@farmanesia.com',
    createdAt: '2025-04-05T14:30:00',
    updatedAt: '2025-04-15T16:45:00',
    items: [
      {
        id: 'POI-001',
        productId: 'P001',
        productName: 'Paracetamol 500mg',
        sku: 'PAR500MG',
        quantity: 100,
        unit: 'Strip',
        unitPrice: 45000,
        discount: 0,
        subtotal: 4500000,
        tax: 450000,
        total: 4950000,
        received: 100,
        receivedDate: '2025-04-15'
      },
      {
        id: 'POI-002',
        productId: 'P002',
        productName: 'Vitamin C 1000mg',
        sku: 'VITC1000',
        quantity: 80,
        unit: 'Botol',
        unitPrice: 100000,
        discount: 500000,
        subtotal: 8000000,
        tax: 800000,
        total: 8300000,
        received: 80,
        receivedDate: '2025-04-15'
      }
    ]
  },
  {
    id: 'PO-20250416-001',
    reference: 'PO/2025/04/002',
    supplierId: 'S002',
    supplierName: 'PT Medika Farma',
    branchId: 'BR-001',
    branchName: 'Apotek Pusat - Jakarta',
    orderDate: '2025-04-16',
    expectedDeliveryDate: '2025-04-21',
    actualDeliveryDate: null,
    status: 'ordered',
    statusColor: '#f97316', // Orange for ordered
    subtotal: 5500000,
    tax: 550000,
    discount: 0,
    total: 6050000,
    paymentStatus: 'pending',
    paymentStatusColor: '#f97316', // Orange for pending
    paymentMethod: null,
    paymentDate: null,
    notes: 'Pembelian obat resep',
    createdBy: 'pharmacist@farmanesia.com',
    updatedBy: 'pharmacist@farmanesia.com',
    createdAt: '2025-04-16T11:10:00',
    updatedAt: '2025-04-16T11:10:00',
    items: [
      {
        id: 'POI-003',
        productId: 'P003',
        productName: 'Antibiotik Amoxicillin',
        sku: 'AMOX500',
        quantity: 50,
        unit: 'Strip',
        unitPrice: 110000,
        discount: 0,
        subtotal: 5500000,
        tax: 550000,
        total: 6050000,
        received: 0,
        receivedDate: null
      }
    ]
  },
  {
    id: 'PO-20250418-001',
    reference: 'PO/2025/04/003',
    supplierId: 'S003',
    supplierName: 'PT Medical Supplies',
    branchId: 'BR-002',
    branchName: 'Apotek Cabang - Bandung',
    orderDate: '2025-04-18',
    expectedDeliveryDate: '2025-04-23',
    actualDeliveryDate: null,
    status: 'draft',
    statusColor: '#a1a1aa', // Gray for draft
    subtotal: 3500000,
    tax: 350000,
    discount: 100000,
    total: 3750000,
    paymentStatus: 'draft',
    paymentStatusColor: '#a1a1aa', // Gray for draft
    paymentMethod: null,
    paymentDate: null,
    notes: 'Pembelian alat kesehatan',
    createdBy: 'manager@farmanesia.com',
    updatedBy: 'manager@farmanesia.com',
    createdAt: '2025-04-18T10:15:00',
    updatedAt: '2025-04-18T10:15:00',
    items: [
      {
        id: 'POI-004',
        productId: 'P004',
        productName: 'Masker Medis (Box)',
        sku: 'MSKBOX50',
        quantity: 70,
        unit: 'Box',
        unitPrice: 50000,
        discount: 100000,
        subtotal: 3500000,
        tax: 350000,
        total: 3750000,
        received: 0,
        receivedDate: null
      }
    ]
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Authenticate user - uncomment for production
    // const user = await authenticateUser(req);
    // if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
    //   return res.status(403).json({ message: 'Unauthorized access' });
    // }
    
    // Handle GET request to fetch purchase orders
    if (req.method === 'GET') {
      // Get query parameters
      const { 
        id, 
        status,
        supplierId,
        branchId,
        startDate,
        endDate,
        limit = '50', 
        page = '1' 
      } = req.query;
      
      // Return specific purchase order by ID
      if (id) {
        const order = purchaseOrders.find(po => po.id === id);
        if (!order) {
          return res.status(404).json({ message: 'Purchase order not found' });
        }
        return res.status(200).json(order);
      }
      
      // Filter purchase orders based on query parameters
      let filteredOrders = [...purchaseOrders];
      
      // Filter by status
      if (status) {
        filteredOrders = filteredOrders.filter(
          po => po.status === status
        );
      }
      
      // Filter by supplier
      if (supplierId) {
        filteredOrders = filteredOrders.filter(
          po => po.supplierId === supplierId
        );
      }
      
      // Filter by branch
      if (branchId) {
        filteredOrders = filteredOrders.filter(
          po => po.branchId === branchId
        );
      }
      
      // Filter by date range
      if (startDate && endDate) {
        const start = new Date(startDate.toString());
        const end = new Date(endDate.toString());
        
        filteredOrders = filteredOrders.filter(po => {
          const orderDate = new Date(po.orderDate);
          return orderDate >= start && orderDate <= end;
        });
      }
      
      // Sort by order date descending (newest first)
      filteredOrders.sort((a, b) => {
        return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
      });
      
      // Pagination
      const pageNum = parseInt(page.toString());
      const limitNum = parseInt(limit.toString());
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = pageNum * limitNum;
      const paginatedOrders = filteredOrders.slice(startIndex, endIndex);
      
      // Return paginated results with metadata
      return res.status(200).json({
        purchaseOrders: paginatedOrders,
        pagination: {
          total: filteredOrders.length,
          page: pageNum,
          limit: limitNum,
          pages: Math.ceil(filteredOrders.length / limitNum)
        }
      });
    }
    
    // Handle POST request to create/update purchase order
    if (req.method === 'POST') {
      const order = req.body;
      
      // Validate required fields
      if (!order.supplierId || !order.branchId || !order.items || !order.items.length) {
        return res.status(400).json({ 
          message: 'Missing required fields (supplierId, branchId, items)' 
        });
      }
      
      // Set appropriate status colors based on status
      let statusColor = '#a1a1aa'; // Default gray for draft
      if (order.status === 'ordered') {
        statusColor = '#f97316'; // Orange for ordered
      } else if (order.status === 'delivered') {
        statusColor = '#16a34a'; // Green for delivered
      } else if (order.status === 'cancelled') {
        statusColor = '#dc2626'; // Red for cancelled
      }
      
      let paymentStatusColor = '#a1a1aa'; // Default gray for draft
      if (order.paymentStatus === 'pending') {
        paymentStatusColor = '#f97316'; // Orange for pending
      } else if (order.paymentStatus === 'paid') {
        paymentStatusColor = '#ef4444'; // Red for paid to match theme
      } else if (order.paymentStatus === 'cancelled') {
        paymentStatusColor = '#dc2626'; // Dark red for cancelled
      }
      
      // In a real implementation, this would add to a database
      // For this demo, just return success with the purchase order data
      
      return res.status(201).json({
        message: 'Purchase order created/updated successfully',
        purchaseOrder: {
          id: order.id || `PO-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${(purchaseOrders.length + 1).toString().padStart(3, '0')}`,
          reference: order.reference || `PO/${new Date().getFullYear()}/${(new Date().getMonth() + 1).toString().padStart(2, '0')}/${(purchaseOrders.length + 1).toString().padStart(3, '0')}`,
          ...order,
          statusColor,
          paymentStatusColor,
          createdAt: order.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      });
    }
    
    // Handle PUT request to update purchase order status
    if (req.method === 'PUT') {
      const { id } = req.query;
      const updates = req.body;
      
      if (!id) {
        return res.status(400).json({ message: 'Purchase order ID is required' });
      }
      
      // Check if purchase order exists
      const orderExists = purchaseOrders.some(po => po.id === id);
      if (!orderExists) {
        return res.status(404).json({ message: 'Purchase order not found' });
      }
      
      // Set appropriate status colors based on status
      if (updates.status) {
        let statusColor = '#a1a1aa'; // Default gray for draft
        if (updates.status === 'ordered') {
          statusColor = '#f97316'; // Orange for ordered
        } else if (updates.status === 'delivered') {
          statusColor = '#16a34a'; // Green for delivered
        } else if (updates.status === 'cancelled') {
          statusColor = '#dc2626'; // Red for cancelled
        }
        updates.statusColor = statusColor;
      }
      
      if (updates.paymentStatus) {
        let paymentStatusColor = '#a1a1aa'; // Default gray for draft
        if (updates.paymentStatus === 'pending') {
          paymentStatusColor = '#f97316'; // Orange for pending
        } else if (updates.paymentStatus === 'paid') {
          paymentStatusColor = '#ef4444'; // Red for paid to match theme
        } else if (updates.paymentStatus === 'cancelled') {
          paymentStatusColor = '#dc2626'; // Dark red for cancelled
        }
        updates.paymentStatusColor = paymentStatusColor;
      }
      
      // In a real implementation, this would update the database
      
      return res.status(200).json({
        message: 'Purchase order status updated successfully',
        id,
        updates,
        updatedAt: new Date().toISOString()
      });
    }
    
    // Handle DELETE request to delete a draft purchase order
    if (req.method === 'DELETE') {
      const { id } = req.query;
      
      if (!id) {
        return res.status(400).json({ message: 'Purchase order ID is required' });
      }
      
      // Check if purchase order exists
      const order = purchaseOrders.find(po => po.id === id);
      if (!order) {
        return res.status(404).json({ message: 'Purchase order not found' });
      }
      
      // Only allow deletion of draft orders
      if (order.status !== 'draft') {
        return res.status(400).json({ 
          message: 'Only draft purchase orders can be deleted' 
        });
      }
      
      // In a real implementation, this would delete from the database
      
      return res.status(200).json({
        message: 'Purchase order deleted successfully',
        id
      });
    }
    
    // Method not allowed
    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Error processing purchase orders request:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
