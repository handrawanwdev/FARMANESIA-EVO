import { Product } from '../components/AutocompleteDropdown';
import { 
  getStocktakeLocations as getApiLocations,
  getStocktakeShelves as getApiShelves,
  getStocktakeProducts as getApiProducts,
  getStocktakeHistory as getApiHistory,
  getStocktakeHistoryDetail as getApiHistoryDetail,
  searchStocktakeProducts as searchApiProducts,
  saveStocktakeSession as saveApiSession,
  updateStocktakeStatus as updateApiStatus
} from './stocktake-api-service';
import logger from '@/lib/logger';

// Types
export interface StocktakeItem {
  id: string;
  productId?: string;
  productName: string;
  sku: string;
  unit: string;
  systemStock: number;
  physicalStock: number;
  variance: number;
  hasVariance: boolean;
  reasonType?: string;
  reason?: string;
  batchNumber?: string;
  manufacturer?: string;
  expiryDate?: Date | null;
  locationId?: string;
  locationName?: string;
  isManualEntry?: boolean;
}

export interface StocktakeSession {
  id?: string;
  date: Date;
  location: string;
  stocktakeBy: string;
  approvedBy?: string;
  totalItems?: number;
  itemsWithVariance?: number;
  status?: 'completed' | 'investigation' | 'pending' | 'cancelled';
  attachmentUrl?: string;
  notes?: string;
  items: StocktakeItem[];
}

// Alasan varians
const varianceReasons = [
  { id: 'damage', name: 'Rusak/Cacat' },
  { id: 'missing', name: 'Hilang' },
  { id: 'theft', name: 'Pencurian' },
  { id: 'expired', name: 'Kadaluwarsa' },
  { id: 'incorrect-count', name: 'Kesalahan Hitung' },
  { id: 'system-error', name: 'Error Sistem' },
  { id: 'other', name: 'Lainnya' },
];

/**
 * Get all locations for stocktake
 */
export const getStocktakeLocations = async (): Promise<Record<string, string>> => {
  try {
    return await getApiLocations();
  } catch (error) {
    logger.error('Failed to get stocktake locations, using fallback data', error);
    // Fallback to mock data
    return {
      'gudang-utama': 'Gudang Utama',
      'rak-display': 'Rak Display',
      'area-depan': 'Area Depan',
      'gudang-samping': 'Gudang Samping'
    };
  }
};

/**
 * Get shelves for a specific location
 */
export const getStocktakeShelves = async (locationId: string): Promise<Array<{id: string, name: string}>> => {
  try {
    return await getApiShelves(locationId);
  } catch (error) {
    logger.error(`Failed to get shelves for location ${locationId}, using fallback data`, error);
    // Fallback to mock shelves data
    const mockShelves = {
      'gudang-utama': [
        { id: 'gu-a1', name: 'Rak A1' },
        { id: 'gu-a2', name: 'Rak A2' },
        { id: 'gu-b1', name: 'Rak B1' },
        { id: 'gu-b2', name: 'Rak B2' },
      ],
      'rak-display': [
        { id: 'rd-1', name: 'Display 1' },
        { id: 'rd-2', name: 'Display 2' },
        { id: 'rd-3', name: 'Display 3' },
      ],
      'area-depan': [
        { id: 'ad-1', name: 'Area Kasir' },
        { id: 'ad-2', name: 'Area Konsultasi' },
      ],
      'gudang-samping': [
        { id: 'gs-1', name: 'Rak Samping 1' },
        { id: 'gs-2', name: 'Rak Samping 2' },
      ]
    };
    
    return mockShelves[locationId as keyof typeof mockShelves] || [];
  }
};

/**
 * Get stocktake history
 */
export const getStocktakeHistory = async (): Promise<StocktakeSession[]> => {
  try {
    return await getApiHistory();
  } catch (error) {
    logger.error('Failed to get stocktake history, using fallback data', error);
    // Fallback to mock history data
    return [
      {
        id: 'SO-2025-001',
        date: new Date('2025-01-15'),
        location: 'Gudang Utama',
        stocktakeBy: 'Admin User',
        approvedBy: 'Manager',
        totalItems: 15,
        itemsWithVariance: 3,
        status: 'completed',
        items: []
      },
      {
        id: 'SO-2025-002',
        date: new Date('2025-02-15'),
        location: 'Rak Display',
        stocktakeBy: 'Staff Apotek',
        approvedBy: 'Manager',
        totalItems: 8,
        itemsWithVariance: 1,
        status: 'completed',
        items: []
      }
    ];
  }
};

/**
 * Get stocktake history detail
 */
export const getStocktakeHistoryDetail = async (id: string): Promise<StocktakeSession | undefined> => {
  try {
    return await getApiHistoryDetail(id);
  } catch (error) {
    logger.error(`Failed to get stocktake history detail for ID ${id}`, error);
    // In case of failure, we return undefined to let the UI handle the error
    return undefined;
  }
};

/**
 * Get products for stocktake based on location and shelf
 */
export const getStocktakeProducts = async (shelfId: string): Promise<StocktakeItem[]> => {
  try {
    return await getApiProducts(shelfId);
  } catch (error) {
    logger.error(`Failed to get products for shelf ${shelfId}, using fallback data`, error);
    // Return empty array on failure
    return [];
  }
};

/**
 * Search products for stocktake
 */
export const searchStocktakeProducts = async (query: string): Promise<Product[]> => {
  if (!query || query.trim().length < 2) {
    return [];
  }
  
  try {
    return await searchApiProducts(query);
  } catch (error) {
    logger.error(`Failed to search products with query "${query}", using fallback data`, error);
    // Fallback to filtering mock products
    return [];
  }
};

/**
 * Get stocktake variance reasons
 */
export const getVarianceReasons = (): { id: string; name: string }[] => {
  return varianceReasons;
};

/**
 * Create a new stocktake session
 */
export const createStocktakeSession = (locationId: string, locationName: string): StocktakeSession => {
  return {
    date: new Date(),
    location: locationName,
    stocktakeBy: 'Current User', // Will be replaced with active user
    items: []
  };
};

/**
 * Update stocktake item in session
 */
export const updateStocktakeItem = (
  session: StocktakeSession,
  itemId: string,
  physicalStock: number,
  reasonType?: string,
  reason?: string
): StocktakeSession => {
  const updatedItems = session.items.map(item => {
    if (item.id === itemId) {
      const variance = physicalStock - item.systemStock;
      const hasVariance = variance !== 0;
      
      return {
        ...item,
        physicalStock,
        variance,
        hasVariance,
        reasonType: hasVariance ? reasonType : undefined,
        reason: hasVariance ? reason : undefined
      };
    }
    return item;
  });
  
  return {
    ...session,
    items: updatedItems,
    itemsWithVariance: updatedItems.filter(item => item.hasVariance).length
  };
};

/**
 * Add stocktake item to session
 */
export const addStocktakeItem = (
  session: StocktakeSession,
  product: Product,
  physicalStock: number,
  locationId: string,
  locationName: string
): StocktakeSession => {
  // Get system stock from product (fetched from API later)
  const systemStock = product.stockQuantity || Math.floor(Math.random() * 100) + 10;
  const variance = physicalStock - systemStock;
  const hasVariance = variance !== 0;
  
  const newItem: StocktakeItem = {
    id: `manual-${Date.now()}`,
    productId: product.id,
    productName: product.name,
    sku: product.sku || '',
    unit: product.unit || 'Tablet',
    systemStock,
    physicalStock,
    variance,
    hasVariance,
    locationId,
    locationName,
    isManualEntry: true
  };
  
  return {
    ...session,
    items: [...session.items, newItem],
    itemsWithVariance: session.items.filter(item => item.hasVariance).length + (hasVariance ? 1 : 0),
    totalItems: (session.totalItems || 0) + 1
  };
};

/**
 * Remove stocktake item from session
 */
export const removeStocktakeItem = (session: StocktakeSession, itemId: string): StocktakeSession => {
  const updatedItems = session.items.filter(item => item.id !== itemId);
  
  return {
    ...session,
    items: updatedItems,
    totalItems: updatedItems.length,
    itemsWithVariance: updatedItems.filter(item => item.hasVariance).length
  };
};

/**
 * Save stocktake session
 */
export const saveStocktakeSession = async (session: StocktakeSession): Promise<{success: boolean, id?: string}> => {
  try {
    return await saveApiSession(session);
  } catch (error: any) {
    logger.error('Failed to save stocktake session:', error);
    throw new Error(`Failed to save stocktake session: ${error.message}`);
  }
};

/**
 * Update stocktake status
 */
export const updateStocktakeStatus = async (
  id: string,
  status: 'completed' | 'investigation' | 'pending' | 'cancelled',
  notes?: string,
  approvedBy?: string
): Promise<boolean> => {
  try {
    return await updateApiStatus(id, status, notes, approvedBy);
  } catch (error: any) {
    logger.error(`Failed to update stocktake status for ID ${id}:`, error);
    throw new Error(`Failed to update stocktake status: ${error.message}`);
  }
};
      approvedBy: 'Apoteker Penanggung Jawab',
      totalItems: 25,
      itemsWithVariance: 5,
      status: 'completed',
      items: [
        {
          id: '1',
          productId: '001',
          productName: 'Paracetamol 500mg',
          sku: 'PARA-001',
          unit: 'strip',
          locationId: 'pharmacy',
          locationName: 'Area Farmasi',
          systemStock: 100,
          physicalStock: 95,
          variance: -5,
          hasVariance: true,
          reason: 'expired',
          batchNumber: 'B12345'
        },
        {
          id: '2',
          productId: '002',
          productName: 'Amoxicillin 500mg',
          sku: 'AMOX-001',
          unit: 'strip',
          locationId: 'pharmacy',
          locationName: 'Area Farmasi',
          systemStock: 50,
          physicalStock: 47,
          variance: -3,
          hasVariance: true,
          reason: 'damage',
          batchNumber: 'B24680'
        }
      ]
    },
    {
      id: 'SO-2025-002',
      date: new Date('2025-04-01'),
      location: 'Rak Display',
      stocktakeBy: 'Staff Apotek',
      approvedBy: 'Supervisor Apotek',
      totalItems: 15,
      itemsWithVariance: 2,
      status: 'completed',
      items: []
    }
  ];
};
