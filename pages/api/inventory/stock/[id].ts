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

// Get mock stock data based on ID
const getMockStockItem = (id: string): StockItem | null => {
  const mockItems: StockItem[] = [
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
  
  return mockItems.find(item => item.id === id) || null;
};

// Get real stock data if available
const fetchRealStockData = async (id: string): Promise<StockItem | null> => {
  try {
    // Connect to the inventory API
    const response = await axios.get(`http://127.0.0.1:50444/inventory/stock/${id}`, {
      timeout: 2000 // 2 second timeout
    });
    
    if (response.status === 200 && response.data) {
      // Process and map the API response to our data structure
      const item = response.data;
      
      // Check if item has the minimum required fields
      if (!item.id || !item.name || typeof item.currentStock !== 'number') {
        throw new Error('Invalid item data from API');
      }
      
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
        id: item.id,
        name: item.name,
        category: item.category || 'Tidak Dikategorikan',
        currentStock: item.currentStock,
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
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching stock data:', error);
    return null;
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
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid stock item ID' });
    }
    
    // Try to get real data first
    let item = await fetchRealStockData(id);
    let isFromMock = false;
    
    // If real data unavailable, use mock data
    if (!item) {
      console.log(`Using mock data for stock item ID ${id}`);
      item = getMockStockItem(id);
      isFromMock = true;
    }
    
    if (!item) {
      return res.status(404).json({ error: 'Stock item not found' });
    }
    
    res.status(200).json({
      item,
      isFromMock
    });
  } catch (error) {
    console.error('Error in stock item API:', error);
    res.status(500).json({ 
      error: 'An error occurred while processing your request',
      isFromMock: true
    });
  }
}
