import type { NextApiRequest, NextApiResponse } from 'next';

// Sample purchase orders data with red-orange theme color indicators for statuses
const mockPurchaseOrders = [
  {
    id: 'PO-20250408-001',
    supplierName: 'PT Kimia Farma',
    supplierId: 'SUP-001',
    orderDate: '2025-04-08T09:15:30',
    expectedDeliveryDate: '2025-04-15T00:00:00',
    totalAmount: 7500000,
    status: 'pending',
    statusColor: '#f97316',
    paymentStatus: 'unpaid',
    paymentStatusColor: '#ef4444',
    createdBy: 'Sinta Wijaya',
    notes: 'Pemesanan stok obat bulanan',
    items: [
      { id: '1', productId: 'PRD-001', productName: 'Paracetamol 500mg', quantity: 1000, price: 1500, total: 1500000 },
      { id: '2', productId: 'PRD-002', productName: 'Amoxicillin 500mg', quantity: 500, price: 3000, total: 1500000 },
      { id: '3', productId: 'PRD-003', productName: 'Vitamin C 1000mg', quantity: 300, price: 5000, total: 1500000 },
      { id: '4', productId: 'PRD-004', productName: 'Loratadine 10mg', quantity: 600, price: 2500, total: 1500000 },
      { id: '5', productId: 'PRD-005', productName: 'Antasida Doen', quantity: 500, price: 3000, total: 1500000 }
    ]
  },
  {
    id: 'PO-20250407-002',
    supplierName: 'PT Medika Sejahtera',
    supplierId: 'SUP-002',
    orderDate: '2025-04-07T13:45:22',
    expectedDeliveryDate: '2025-04-14T00:00:00',
    totalAmount: 9250000,
    status: 'approved',
    statusColor: '#ef4444',
    paymentStatus: 'partial',
    paymentStatusColor: '#fb923c',
    createdBy: 'Maya Silvia',
    notes: 'Pemesanan alat kesehatan',
    items: [
      { id: '1', productId: 'PRD-101', productName: 'Masker Medis 3-Ply', quantity: 5000, price: 1000, total: 5000000 },
      { id: '2', productId: 'PRD-102', productName: 'Hand Sanitizer 500ml', quantity: 300, price: 25000, total: 7500000 },
      { id: '3', productId: 'PRD-103', productName: 'Thermometer Digital', quantity: 50, price: 75000, total: 3750000 }
    ]
  },
  {
    id: 'PO-20250406-003',
    supplierName: 'PT Pharma Indonesia',
    supplierId: 'SUP-003',
    orderDate: '2025-04-06T11:20:15',
    expectedDeliveryDate: '2025-04-13T00:00:00',
    totalAmount: 5750000,
    status: 'delivered',
    statusColor: '#a86f3e',
    paymentStatus: 'paid',
    paymentStatusColor: '#a86f3e',
    createdBy: 'Ahmad Ridwan',
    notes: 'Pemesanan vitamin dan suplemen',
    items: [
      { id: '1', productId: 'PRD-301', productName: 'Blackmores Vitamin E', quantity: 150, price: 18000, total: 2700000 },
      { id: '2', productId: 'PRD-302', productName: 'Enervon-C Tablet', quantity: 250, price: 12000, total: 3000000 }
    ]
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Handle GET request to fetch purchase orders
    if (req.method === 'GET') {
      const { page = 1, limit = 10, search = '', status, supplierId } = req.query;
      
      // Filter purchase orders based on search query
      let filteredOrders = [...mockPurchaseOrders];
      
      if (search) {
        const searchLower = search.toString().toLowerCase();
        filteredOrders = filteredOrders.filter(order => 
          order.id.toLowerCase().includes(searchLower) ||
          order.supplierName.toLowerCase().includes(searchLower) ||
          order.createdBy?.toLowerCase().includes(searchLower)
        );
      }
      
      // Filter by status if provided
      if (status) {
        filteredOrders = filteredOrders.filter(order => 
          order.status === status
        );
      }
      
      // Filter by supplier if provided
      if (supplierId) {
        filteredOrders = filteredOrders.filter(order => 
          order.supplierId === supplierId
        );
      }
      
      // Pagination logic
      const pageNum = parseInt(page.toString());
      const limitNum = parseInt(limit.toString());
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = pageNum * limitNum;
      const paginatedOrders = filteredOrders.slice(startIndex, endIndex);
      
      return res.status(200).json({
        orders: paginatedOrders,
        pagination: {
          total: filteredOrders.length,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(filteredOrders.length / limitNum)
        }
      });
    }
    
    // Handle POST request to create purchase order
    if (req.method === 'POST') {
      const newOrder = req.body;
      
      // Validate required fields
      const requiredFields = ['supplierName', 'supplierId', 'items'];
      const missingFields = requiredFields.filter(field => !newOrder[field]);
      
      if (missingFields.length > 0) {
        return res.status(400).json({
          error: `Missing required fields: ${missingFields.join(', ')}`
        });
      }
      
      // Generate a unique order ID
      const orderDate = new Date().toISOString().split('T')[0].replace(/-/g, '');
      const orderCount = mockPurchaseOrders.length + 1;
      const orderId = `PO-${orderDate}-${String(orderCount).padStart(3, '0')}`;
      
      // Calculate total amount
      const totalAmount = newOrder.items.reduce((sum: number, item: any) => 
        sum + (item.quantity * item.price), 0
      );
      
      // Create new order object
      const order = {
        id: orderId,
        orderDate: new Date().toISOString(),
        expectedDeliveryDate: newOrder.expectedDeliveryDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        totalAmount,
        status: 'pending',
        statusColor: '#f97316',
        paymentStatus: 'unpaid',
        paymentStatusColor: '#ef4444',
        createdBy: 'Current User',
        ...newOrder
      };
      
      // Add to mock orders array
      mockPurchaseOrders.push(order);
      
      return res.status(201).json(order);
    }
    
    // Handle PUT request to update purchase order
    if (req.method === 'PUT') {
      const { id, ...updateData } = req.body;
      
      if (!id) {
        return res.status(400).json({ error: 'Order ID is required' });
      }
      
      // Find the order by ID
      const orderIndex = mockPurchaseOrders.findIndex(o => o.id === id);
      
      if (orderIndex === -1) {
        return res.status(404).json({ error: 'Purchase order not found' });
      }
      
      // Update order data
      const updatedOrder = {
        ...mockPurchaseOrders[orderIndex],
        ...updateData
      };
      
      // Update the array
      mockPurchaseOrders[orderIndex] = updatedOrder;
      
      return res.status(200).json(updatedOrder);
    }
    
    // Handle DELETE request
    if (req.method === 'DELETE') {
      const { id } = req.query;
      
      if (!id) {
        return res.status(400).json({ error: 'Order ID is required' });
      }
      
      // Find the order by ID
      const orderIndex = mockPurchaseOrders.findIndex(o => o.id === id.toString());
      
      if (orderIndex === -1) {
        return res.status(404).json({ error: 'Purchase order not found' });
      }
      
      // Remove order from array
      mockPurchaseOrders.splice(orderIndex, 1);
      
      return res.status(200).json({ 
        message: 'Purchase order deleted successfully', 
        id 
      });
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
