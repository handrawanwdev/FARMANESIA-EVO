import { NextApiRequest, NextApiResponse } from 'next';

// Mock stock items data
const mockStockItems = [
  {
    id: '1',
    name: 'Paracetamol 500mg',
    sku: 'PAR-500',
    category: 'Obat Bebas',
    currentStock: 150,
    reorderPoint: 50,
    unit: 'Strip',
    location: 'Rak A-1',
    expiry: '2025-12-31',
    supplier: 'PT Kimia Farma',
    price: 5000,
    status: 'normal'
  },
  {
    id: '2',
    name: 'Amoxicillin 500mg',
    sku: 'AMX-500',
    category: 'Obat Keras',
    currentStock: 25,
    reorderPoint: 30,
    unit: 'Strip',
    location: 'Rak B-2',
    expiry: '2025-10-15',
    supplier: 'PT Sanbe Farma',
    price: 15000,
    status: 'low_stock'
  },
  {
    id: '3',
    name: 'Vitamin C 1000mg',
    sku: 'VIT-C-1000',
    category: 'Suplemen',
    currentStock: 0,
    reorderPoint: 20,
    unit: 'Botol',
    location: 'Rak C-3',
    expiry: '2026-03-20',
    supplier: 'PT Kalbe Farma',
    price: 25000,
    status: 'out_of_stock'
  },
  {
    id: '4',
    name: 'Betadine 15ml',
    sku: 'BET-15',
    category: 'Antiseptik',
    currentStock: 80,
    reorderPoint: 25,
    unit: 'Botol',
    location: 'Rak D-1',
    expiry: '2025-09-15',
    supplier: 'PT Mundipharma',
    price: 12000,
    status: 'near_expiry'
  },
  {
    id: '5',
    name: 'Omeprazole 20mg',
    sku: 'OME-20',
    category: 'Obat Keras',
    currentStock: 120,
    reorderPoint: 40,
    unit: 'Strip',
    location: 'Rak B-3',
    expiry: '2026-01-10',
    supplier: 'PT Dexa Medica',
    price: 8000,
    status: 'normal'
  }
];

interface QueryParams {
  term?: string;
  category?: string;
  lowStock?: string;
  outOfStock?: string;
  nearExpiry?: string;
  location?: string;
  page?: string;
  limit?: string;
  sortBy?: string;
  sortOrder?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: `Method ${req.method} Not Allowed` });
  }
  
  try {
    const { term, category, lowStock, outOfStock, nearExpiry, location, page = '1', limit = '20', sortBy = 'name', sortOrder = 'asc' } = req.query as QueryParams;
    
    const pageNum = parseInt(page.toString(), 10);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit.toString(), 10)));
    
    console.log('Stock search request:', { term, category, lowStock, outOfStock, nearExpiry, location });
    
    let filteredItems = [...mockStockItems];
    
    // Apply search term filter
    if (term) {
      const searchLower = term.toString().toLowerCase();
      filteredItems = filteredItems.filter(item => 
        item.name.toLowerCase().includes(searchLower) ||
        item.sku.toLowerCase().includes(searchLower) ||
        item.category.toLowerCase().includes(searchLower) ||
        item.supplier.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply category filter
    if (category) {
      filteredItems = filteredItems.filter(item => 
        item.category.toLowerCase().includes(category.toString().toLowerCase())
      );
    }
    
    // Apply stock status filters
    if (lowStock === 'true') {
      filteredItems = filteredItems.filter(item => item.status === 'low_stock');
    }
    
    if (outOfStock === 'true') {
      filteredItems = filteredItems.filter(item => item.status === 'out_of_stock');
    }
    
    if (nearExpiry === 'true') {
      filteredItems = filteredItems.filter(item => item.status === 'near_expiry');
    }
    
    // Apply location filter
    if (location) {
      filteredItems = filteredItems.filter(item => 
        item.location.toLowerCase().includes(location.toString().toLowerCase())
      );
    }
    
    // Apply sorting
    filteredItems.sort((a, b) => {
      let aValue = a[sortBy as keyof typeof a];
      let bValue = b[sortBy as keyof typeof b];
      
      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();
      
      if (sortOrder === 'desc') {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      } else {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      }
    });
    
    // Apply pagination
    const total = filteredItems.length;
    const totalPages = Math.ceil(total / limitNum);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = pageNum * limitNum;
    const paginatedItems = filteredItems.slice(startIndex, endIndex);
    
    console.log(`Retrieved ${paginatedItems.length} stock items`, { total });
    
    res.status(200).json({
      success: true,
      data: paginatedItems,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        isMock: true
      }
    });
  } catch (error) {
    console.error('Stock search error:', error);
    res.status(500).json({ success: false, message: 'Failed to search stock items' });
  }
};
