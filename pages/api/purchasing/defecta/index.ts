import { NextApiRequest, NextApiResponse } from 'next';

// Mock defecta items data
const mockDefectaItems = [
  {
    id: "def-001",
    productId: "PRD-001",
    productName: "Paracetamol 500mg",
    sku: "PAR-500",
    quantity: 30,
    price: 2500,
    lastPurchasePrice: 2300,
    priority: "high",
    supplier: "PT Kimia Farma",
    currentStock: 10,
    minimumStock: 50,
    reorderPoint: 25,
    status: "pending",
    createdAt: new Date().toISOString()
  },
  {
    id: "def-002",
    productId: "PRD-002",
    productName: "Amoxicillin 500mg",
    sku: "AMX-500",
    quantity: 20,
    price: 4200,
    lastPurchasePrice: 4000,
    priority: "high",
    supplier: "PT Kimia Farma",
    currentStock: 5,
    minimumStock: 30,
    reorderPoint: 15,
    status: "pending",
    createdAt: new Date().toISOString()
  },
  {
    id: "def-003",
    productId: "PRD-003",
    productName: "Vitamin C 1000mg",
    sku: "VTC-1000",
    quantity: 25,
    price: 3500,
    lastPurchasePrice: 3300,
    priority: "medium",
    supplier: "PT Kimia Farma",
    currentStock: 15,
    minimumStock: 40,
    reorderPoint: 20,
    status: "approved",
    createdAt: new Date().toISOString()
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // GET - List defecta items
    if (req.method === 'GET') {
      const { status, priority, search } = req.query;
      
      let filteredItems = [...mockDefectaItems];
      
      // Apply filters
      if (status) {
        filteredItems = filteredItems.filter(item => item.status === status);
      }
      if (priority) {
        filteredItems = filteredItems.filter(item => item.priority === priority);
      }
      if (search) {
        const searchLower = search.toString().toLowerCase();
        filteredItems = filteredItems.filter(item => 
          item.productName.toLowerCase().includes(searchLower) ||
          item.sku.toLowerCase().includes(searchLower) ||
          item.supplier.toLowerCase().includes(searchLower)
        );
      }
      
      return res.status(200).json({
        items: filteredItems,
        total: filteredItems.length
      });
    }
    
    // POST - Create new defecta item
    if (req.method === 'POST') {
      const data = req.body;
      
      if (!data.productId || !data.productName) {
        return res.status(400).json({ error: 'Invalid request data. Required fields missing.' });
      }
      
      const newDefectaItem = {
        id: `def-${String(mockDefectaItems.length + 1).padStart(3, '0')}`,
        ...data,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      
      mockDefectaItems.push(newDefectaItem);
      return res.status(201).json(newDefectaItem);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/defecta API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
