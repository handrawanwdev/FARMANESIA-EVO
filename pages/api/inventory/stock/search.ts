import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import axios from 'axios';

interface StockItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  location: string;
  expiryDate?: string;
  boxQuantity?: number;
  minStockLevel: number;
  reorderPoint: number;
  isLowStock: boolean;
  isOutOfStock: boolean;
  isNearExpiry: boolean;
  alternativeLocations?: string[];
}

// Get mock stock data
const getMockStockItems = (): StockItem[] => {
  return [
    {
      id: 'p001',
      name: 'Paracetamol 500mg',
      category: 'Analgesik & Antipiretik',
      currentStock: 45,
      location: 'Rak A3-02',
      expiryDate: '2026-05-20',
      boxQuantity: 3,
      minStockLevel: 10,
      reorderPoint: 15,
      isLowStock: false,
      isOutOfStock: false,
      isNearExpiry: false
    },
    {
      id: 'p002',
      name: 'Pseudoephedrine HCl',
      category: 'Dekongestan',
      currentStock: 8,
      location: 'Rak B2-04',
      expiryDate: '2025-12-15',
      boxQuantity: 1,
      minStockLevel: 10,
      reorderPoint: 15,
      isLowStock: true,
      isOutOfStock: false,
      isNearExpiry: false,
      alternativeLocations: ['Gudang Utama C2-08']
    },
    {
      id: 'p003',
      name: 'Cetirizine 10mg',
      category: 'Antihistamin',
      currentStock: 30,
      location: 'Rak A5-01',
      expiryDate: '2026-08-10',
      boxQuantity: 2,
      minStockLevel: 15,
      reorderPoint: 20,
      isLowStock: false,
      isOutOfStock: false,
      isNearExpiry: false
    },
    {
      id: 'p004',
      name: 'Loratadine 10mg',
      category: 'Antihistamin',
      currentStock: 25,
      location: 'Rak A5-03',
      expiryDate: '2026-04-30',
      boxQuantity: 2,
      minStockLevel: 15,
      reorderPoint: 20,
      isLowStock: false,
      isOutOfStock: false,
      isNearExpiry: false
    },
    {
      id: 'p005',
      name: 'Ibuprofen 400mg',
      category: 'NSAID',
      currentStock: 0,
      location: 'Rak A4-02',
      expiryDate: '2026-02-28',
      boxQuantity: 0,
      minStockLevel: 15,
      reorderPoint: 20,
      isLowStock: false,
      isOutOfStock: true,
      isNearExpiry: false,
      alternativeLocations: []
    },
    {
      id: 'p006',
      name: 'Ambroxol Sirup',
      category: 'Ekspektoran',
      currentStock: 12,
      location: 'Rak B4-03',
      expiryDate: '2025-08-15',
      boxQuantity: 1,
      minStockLevel: 10,
      reorderPoint: 15,
      isLowStock: false,
      isOutOfStock: false,
      isNearExpiry: true,
      alternativeLocations: []
    }
  ];
};

// Search mock data
const searchMockStockItems = (term: string): StockItem[] => {
  const items = getMockStockItems();
  const lowerTerm = term.toLowerCase();
  
  return items.filter(item => 
    item.name.toLowerCase().includes(lowerTerm) ||
    item.category.toLowerCase().includes(lowerTerm) ||
    item.id.toLowerCase().includes(lowerTerm)
  );
};

// Get real stock data if available
const fetchRealStockData = async (searchTerm: string): Promise<{ items: StockItem[], isFromMock: boolean }> => {
  try {
    // Connect to the inventory API
    const response = await axios.get(`http://127.0.0.1:50444/inventory/search?term=${encodeURIComponent(searchTerm)}`, {
      timeout: 2000 // 2 second timeout
    });
    
    if (response.status === 200 && Array.isArray(response.data)) {
      // Map API response to our data structure
      const items: StockItem[] = response.data.map((item: any) => {
        // Calculate stock status flags
        const isLowStock = item.currentStock <= (item.minStockLevel || 10);
        const isOutOfStock = item.currentStock <= 0;
        
        // Calculate expiry status
        const expiryDate = item.expiryDate ? new Date(item.expiryDate) : null;
        const today = new Date();
        const threeMonthsFromNow = new Date();
        threeMonthsFromNow.setMonth(today.getMonth() + 3);
        
        const isNearExpiry = expiryDate ? expiryDate < threeMonthsFromNow : false;
        
        return {
          id: item.id || item.productId || `p${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
          name: item.name || item.productName,
          category: item.category || 'Tidak Dikategorikan',
          currentStock: item.currentStock || item.stock || 0,
          location: item.location || 'Lokasi tidak tersedia',
          expiryDate: item.expiryDate,
          boxQuantity: item.boxQuantity,
          minStockLevel: item.minStockLevel || 10,
          reorderPoint: item.reorderPoint || 15,
          isLowStock,
          isOutOfStock,
          isNearExpiry,
          alternativeLocations: item.alternativeLocations || []
        };
      });
      
      return { items, isFromMock: false };
    }
    
    throw new Error('Invalid response format from API');
  } catch (error) {
    console.error('Error fetching stock data:', error);
    
    // Fallback to mock data
    const mockItems = searchMockStockItems(searchTerm);
    return { items: mockItems, isFromMock: true };
  }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Validate method
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  // Get session (optional in development)
  const session = await getServerSession(req, res, authOptions);
  
  if (process.env.NODE_ENV === 'production' && !session) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  try {
    const { term } = req.query;
    
    if (!term || typeof term !== 'string') {
      return res.status(400).json({ error: 'Search term is required' });
    }
    
    // Try to get real data first
    const { items, isFromMock } = await fetchRealStockData(term);
    
    res.status(200).json({
      items,
      count: items.length,
      searchTerm: term,
      isFromMock
    });
  } catch (error) {
    console.error('Error in stock search API:', error);
    res.status(500).json({ 
      error: 'An error occurred while processing your request',
      isFromMock: true
    });
  }
}
