import { NextApiRequest, NextApiResponse } from 'next';

// Function to fetch low stock and out-of-stock items from inventory
async function getInventoryDefectaItems() {
  try {
    // Get low stock items
    const lowStockResponse = await fetch('http://localhost:7072/api/inventory/stock/search?lowStock=true');
    const lowStockData = await lowStockResponse.json();
    
    // Get out of stock items
    const outOfStockResponse = await fetch('http://localhost:7072/api/inventory/stock/search?outOfStock=true');
    const outOfStockData = await outOfStockResponse.json();
    
    // Combine and transform data
    const allItems = [
      ...(lowStockData.data || []),
      ...(outOfStockData.data || [])
    ];
    
    // Transform inventory data to defecta format
    const defectaItems = allItems.map((item, index) => ({
      id: `def-${item.id}`,
      productId: item.id,
      productName: item.name,
      sku: item.sku,
      quantity: Math.max(item.reorderPoint - item.currentStock, 10), // Calculate needed quantity
      price: item.price,
      lastPurchasePrice: Math.round(item.price * 0.8), // Estimate purchase price
      priority: item.status === 'out_of_stock' ? 'high' : 
                item.currentStock <= (item.reorderPoint * 0.5) ? 'high' : 'medium',
      supplier: item.supplier,
      currentStock: item.currentStock,
      minimumStock: item.reorderPoint,
      reorderPoint: item.reorderPoint,
      status: 'pending',
      category: item.category,
      unit: item.unit,
      location: item.location,
      expiry: item.expiry,
      reason: item.status === 'out_of_stock' ? 'Stok habis - perlu segera dipesan' :
              item.status === 'low_stock' ? `Stok rendah (${item.currentStock}/${item.reorderPoint})` :
              'Perlu restok',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    
    return defectaItems;
  } catch (error) {
    console.error('Error fetching inventory data for defecta:', error);
    return getMockDefectaItems();
  }
}

// Fallback mock data
function getMockDefectaItems() {
  return [
    {
      id: 'def-001',
      productId: 'PRD-001',
      productName: 'Paracetamol 500mg',
      sku: 'PAR-500',
      quantity: 30,
      price: 2500,
      lastPurchasePrice: 2300,
      priority: 'high',
      supplier: 'PT Kimia Farma',
      currentStock: 10,
      minimumStock: 50,
      reorderPoint: 25,
      status: 'pending',
      category: 'Obat Bebas',
      unit: 'Strip',
      location: 'Rak A-1',
      expiry: '2025-12-31',
      reason: 'Stok rendah (10/50)',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'def-002',
      productId: 'PRD-002',
      productName: 'Amoxicillin 500mg',
      sku: 'AMX-500',
      quantity: 20,
      price: 4200,
      lastPurchasePrice: 4000,
      priority: 'high',
      supplier: 'PT Sanbe Farma',
      currentStock: 5,
      minimumStock: 30,
      reorderPoint: 15,
      status: 'pending',
      category: 'Obat Keras',
      unit: 'Strip',
      location: 'Rak B-2',
      expiry: '2025-10-15',
      reason: 'Stok kritis (5/30)',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'def-003',
      productId: 'PRD-003',
      productName: 'Vitamin C 1000mg',
      sku: 'VTC-1000',
      quantity: 25,
      price: 3500,
      lastPurchasePrice: 3300,
      priority: 'high',
      supplier: 'PT Kalbe Farma',
      currentStock: 0,
      minimumStock: 40,
      reorderPoint: 20,
      status: 'pending',
      category: 'Suplemen',
      unit: 'Botol',
      location: 'Rak C-3',
      expiry: '2026-03-20',
      reason: 'Stok habis - perlu segera dipesan',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // GET - List defecta items
    if (req.method === 'GET') {
      const { status, priority, search } = req.query;
      
      // Get integrated inventory data or fallback to mock
      const defectaItems = await getInventoryDefectaItems();
      let filteredItems = [...defectaItems];
      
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
      
      const currentDefectaItems = await getInventoryDefectaItems();
      const newDefectaItem = {
        id: `def-${String(currentDefectaItems.length + 1).padStart(3, '0')}`,
        ...data,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // In production, this would save to database
      console.log('New defecta item created:', newDefectaItem);
      return res.status(201).json(newDefectaItem);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/defecta API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
