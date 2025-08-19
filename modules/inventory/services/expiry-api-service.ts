import logger from '@/lib/logger';
import NodeCache from 'node-cache';
import api from '@/utils/api-client';
import { EXPIRY } from '../constants/api-endpoints';
import { withErrorRecovery } from './recovery-handler';
import { executeOperationBatch } from './recovery-handler';

/**
 * Expiry item type for inventory expiry tracking
 */
export type ExpiryItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber?: string;
  quantity: number;
  expiryDate: Date;
  daysRemaining: number;
  unitOfMeasure: string;
  locationName: string;
  shelfId: string;
  shelfName: string;
  status: 'near_expiry' | 'expired' | 'ok';
  notes?: string;
};

/**
 * Response type for expiry API responses
 */
export type ExpiryItemResponse = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber?: string;
  quantity: number;
  expiryDate: string | Date;
  daysRemaining: number;
  unitOfMeasure: string;
  locationName: string;
  shelfId: string;
  shelfName: string;
  status: 'near_expiry' | 'expired' | 'ok';
  notes?: string;
};

/**
 * Response format for expiry tracking operation results
 */
export type ExpiryTrackingResult = {
  id: string;
  status: 'success' | 'failure';
  message: string;
};

// Cache configuration
const cache = new NodeCache({ 
  stdTTL: 300, // 5 minutes standard TTL
  checkperiod: 60 // Check for expired keys every 1 minute
});

// Constants
const CACHE_KEYS = {
  EXPIRED: 'expired_items',
  NEAR_EXPIRY: 'near_expiry_items',
  ALL_EXPIRY: 'all_expiry_items'
};

/**
 * API service for expiry tracking operations
 * Implements all backend API interactions for the expiry tracking module
 * using centralized endpoint configuration from api-endpoints.ts
 */
export const getExpiryItems = async (filter: 'all' | 'expired' | 'near_expiry' = 'all'): Promise<Array<ExpiryItem>> => {
  // Determine cache key based on filter
  const cacheKey = filter === 'expired' ? CACHE_KEYS.EXPIRED : 
                   filter === 'near_expiry' ? CACHE_KEYS.NEAR_EXPIRY : 
                   CACHE_KEYS.ALL_EXPIRY;
  
  // Check cache first
  const cachedItems = cache.get<Array<ExpiryItem>>(cacheKey);
  if (cachedItems) {
    logger.debug(`Using cached expiry items (filter: ${filter})`);
    return cachedItems;
  }

  try {
    const response = await withErrorRecovery<Array<ExpiryItemResponse>>(
      'getExpiryItems',
      () => api.get<Array<ExpiryItemResponse>>(EXPIRY.LIST, { params: { filter } }),
      { maxRetries: 1 }
    );

    if (response) {
      // Convert API response format to ExpiryItem
      const items = response.map((item: ExpiryItemResponse) => ({
        ...item,
        expiryDate: new Date(item.expiryDate)
      }));
      
      // Cache the result
      cache.set(cacheKey, items);
      return items;
    }
    throw new Error(`Failed to fetch expiry items (filter: ${filter})`);
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error(`Network error fetching expiry items (filter: ${filter}) - server unreachable:`, error);
    } else {
      logger.error(`Error fetching expiry items (filter: ${filter}):`, error);
    }
    
    // In development, we can return mock data
    if (process.env.NODE_ENV !== 'production') {
      logger.info(`Falling back to mock expiry items (filter: ${filter})`);
      return generateMockExpiryItems(filter);
    }
    throw error;
  }
};

/**
 * Handle expiry tracking operations (e.g., dispose, move, extend)
 */
export const handleExpiryOperation = async (
  operationType: 'dispose' | 'move' | 'extend',
  items: Array<{ id: string; quantity?: number; notes?: string; newExpiryDate?: Date; newShelfId?: string }>
): Promise<Array<ExpiryTrackingResult>> => {
  if (!items || items.length === 0) {
    throw new Error('No items provided for expiry operation');
  }
  
  try {
    const response = await withErrorRecovery<Array<ExpiryTrackingResult>>(
      'handleExpiryOperation',
      () => api.post<Array<ExpiryTrackingResult>>(EXPIRY.OPERATIONS, {
        operation: operationType,
        items
      }),
      { maxRetries: 1 }
    );

    if (response) {
      // Invalidate all expiry caches since data has changed
      cache.del(CACHE_KEYS.EXPIRED);
      cache.del(CACHE_KEYS.NEAR_EXPIRY);
      cache.del(CACHE_KEYS.ALL_EXPIRY);
      
      return response;
    }
    throw new Error(`Failed to perform ${operationType} operation on expiry items`);
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error(`Network error performing ${operationType} operation - server unreachable:`, error);
      throw new Error('Network error: Unable to connect to the server. Please check your connection and try again.');
    } else if (error.isAxiosError && error.response) {
      // Handle specific HTTP status codes
      const status = error.response.status;
      if (status === 401 || status === 403) {
        logger.error(`Authentication error performing ${operationType} operation:`, error);
        throw new Error('Authentication error: Please log in again to continue.');
      } else if (status === 400) {
        logger.error(`Validation error performing ${operationType} operation:`, error.response.data);
        throw new Error(`Validation error: ${error.response.data?.message || 'The provided data is invalid.'}`);
      } else {
        logger.error(`Server error performing ${operationType} operation:`, error);
        throw new Error(`Server error: ${error.response.data?.message || 'An unexpected error occurred.'}`);
      }
    } else {
      logger.error(`Error performing ${operationType} operation:`, error);
      throw new Error(`Error: ${error.message}`);
    }
  }
};

/**
 * Get expiry alerts summary (counts by category)
 */
export const getExpirySummary = async (): Promise<{
  expired: number;
  nearExpiry: number;
  total: number;
}> => {
  try {
    const response = await withErrorRecovery<{
      expired: number;
      nearExpiry: number;
      total: number;
    }>(
      'getExpirySummary',
      () => api.get<{
        expired: number;
        nearExpiry: number;
        total: number;
      }>(EXPIRY.SUMMARY),
      { maxRetries: 1 }
    );

    if (response) {
      return response;
    }
    throw new Error('Failed to fetch expiry summary');
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error('Network error fetching expiry summary - server unreachable:', error);
    } else {
      logger.error('Error fetching expiry summary:', error);
    }
    
    // In development, return mock data
    if (process.env.NODE_ENV !== 'production') {
      logger.info('Falling back to mock expiry summary data');
      return {
        expired: 12,
        nearExpiry: 28,
        total: 40
      };
    }
    throw error;
  }
};

/**
 * Batch fetch expiry items by shelf ID in parallel with error resilience
 */
export async function batchGetExpiryItemsByShelf(shelfIds: string[]): Promise<{
  results: Record<string, ExpiryItem[]>;
  errors: Record<string, Error>;
}> {
  return executeOperationBatch(
    shelfIds.map(shelfId => ({
      key: shelfId,
      operation: () => api.get<Array<ExpiryItemResponse>>(EXPIRY.BY_SHELF(shelfId))
        .then(response => response.map((item: ExpiryItemResponse) => ({
          ...item,
          expiryDate: new Date(item.expiryDate)
        })))
    })),
    {
      maxRetries: 1,
      retryDelay: 500,
      onPartialFailure: ({ results, errors }) => {
        logger.warn(`Partial failure loading expiry items. ${Object.keys(errors).length} failures out of ${shelfIds.length} shelves`, errors);
      }
    }
  );
}

/**
 * Generate mock data for development
 */
function generateMockExpiryItems(filter: 'all' | 'expired' | 'near_expiry' = 'all'): Array<ExpiryItem> {
  const today = new Date();
  
  // Create base items
  const items: ExpiryItem[] = [
    {
      id: '1',
      productId: 'p1',
      productName: 'Paracetamol 500mg',
      sku: 'PCM-500',
      batchNumber: 'BN2023-01',
      quantity: 100,
      expiryDate: new Date(today.getFullYear(), today.getMonth() - 1, today.getDate()),
      daysRemaining: -30,
      unitOfMeasure: 'Tablet',
      locationName: 'Gudang Utama',
      shelfId: 'shelf-1',
      shelfName: 'Rak Obat A1',
      status: 'expired',
      notes: ''
    },
    {
      id: '2',
      productId: 'p2',
      productName: 'Vitamin C 1000mg',
      sku: 'VTC-1000',
      batchNumber: 'BN2023-05',
      quantity: 50,
      expiryDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 25),
      daysRemaining: 25,
      unitOfMeasure: 'Tablet',
      locationName: 'Gudang Utama',
      shelfId: 'shelf-2',
      shelfName: 'Rak Vitamin A2',
      status: 'near_expiry',
      notes: ''
    },
    {
      id: '3',
      productId: 'p3',
      productName: 'Amoxicillin 500mg',
      sku: 'AMX-500',
      batchNumber: 'BN2023-02',
      quantity: 75,
      expiryDate: new Date(today.getFullYear(), today.getMonth() - 2, today.getDate()),
      daysRemaining: -60,
      unitOfMeasure: 'Capsule',
      locationName: 'Rak Display',
      shelfId: 'shelf-3',
      shelfName: 'Rak Obat B1',
      status: 'expired',
      notes: ''
    },
    {
      id: '4',
      productId: 'p4',
      productName: 'Multivitamin',
      sku: 'MV-001',
      batchNumber: 'BN2023-08',
      quantity: 30,
      expiryDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 45),
      daysRemaining: 45,
      unitOfMeasure: 'Bottle',
      locationName: 'Rak Display',
      shelfId: 'shelf-4',
      shelfName: 'Rak Display Depan',
      status: 'ok',
      notes: ''
    },
    {
      id: '5',
      productId: 'p5',
      productName: 'Antiseptic Solution',
      sku: 'ANS-100',
      batchNumber: 'BN2023-03',
      quantity: 15,
      expiryDate: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 15),
      daysRemaining: 15,
      unitOfMeasure: 'Bottle',
      locationName: 'Area Depan',
      shelfId: 'shelf-5',
      shelfName: 'Etalase Utama',
      status: 'near_expiry',
      notes: ''
    }
  ];
  
  // Filter based on the parameter
  if (filter === 'expired') {
    return items.filter(item => item.status === 'expired');
  } else if (filter === 'near_expiry') {
    return items.filter(item => item.status === 'near_expiry');
  }
  
  return items;
}

// Export singleton instance
export const expiryApiService = {
  getExpiryItems,
  handleExpiryOperation,
  getExpirySummary,
  batchGetExpiryItemsByShelf
};
