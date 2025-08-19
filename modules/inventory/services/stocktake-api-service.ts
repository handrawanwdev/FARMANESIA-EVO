import { StocktakeItem, StocktakeSession } from './stocktake-service';
import logger from '@/lib/logger';
import { mockProducts, Product } from '../types';
import NodeCache from 'node-cache';
import api from '@/utils/api-client';
import { STOCKTAKE, PRODUCTS } from '../constants/api-endpoints';
import { LoadingOperations } from '../hooks/use-loading-state';
import { withErrorRecovery, executeOperationBatch } from './recovery-handler';

/**
 * Response type for stocktake session API responses
 */
export type StocktakeSessionResponse = {
  id: string;
  date: string | Date;
  location: string;
  stocktakeBy: string;
  approvedBy?: string;
  totalItems: number;
  itemsWithVariance: number;
  status: 'completed' | 'investigation' | 'pending' | 'cancelled';
  attachmentUrl?: string;
  items?: StocktakeItem[];
  notes?: string;
};

// Cache configuration
const cache = new NodeCache({ 
  stdTTL: 300, // 5 minutes standard TTL
  checkperiod: 60 // Check for expired keys every 1 minute
});

// Constants
const CACHE_KEYS = {
  LOCATIONS: 'stocktake_locations',
  SHELVES_PREFIX: 'stocktake_shelves_',
  PRODUCTS_PREFIX: 'stocktake_products_',
  HISTORY: 'stocktake_history',
  HISTORY_DETAIL_PREFIX: 'stocktake_history_detail_',
};

// We're using the global API client from api-client.ts which already handles:  
// - Base URL configuration
// - Authentication token management
// - Error handling and retries
// - Timeout configuration

/**
 * API service for stocktake operations
 * Implements all backend API interactions for the stocktake module
 * using centralized endpoint configuration from api-endpoints.ts
 */
export const getStocktakeLocations = async (): Promise<Record<string, string>> => {
  // Check cache first
  const cachedLocations = cache.get<Record<string, string>>(CACHE_KEYS.LOCATIONS);
  if (cachedLocations) {
    logger.debug('Using cached stocktake locations');
    return cachedLocations;
  }

  try {
    const response = await api.get<Record<string, string>>(STOCKTAKE.LOCATIONS);

    if (response) {
      // Cache the result
      cache.set(CACHE_KEYS.LOCATIONS, response);
      return response;
    }
    throw new Error('Failed to fetch locations data');
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error('Network error fetching stocktake locations - server unreachable:', error);
    } else {
      logger.error('Error fetching stocktake locations:', error);
    }
    
    // Return mock locations if in development
    if (process.env.NODE_ENV !== 'production') {
      logger.info('Falling back to mock locations data');
      return {
        'gudang-utama': 'Gudang Utama',
        'rak-display': 'Rak Display',
        'area-depan': 'Area Depan',
        'gudang-samping': 'Gudang Samping'
      };
    }
    throw error;
  }
};

/**
 * Get shelves for a specific location
 */
export const getStocktakeShelves = async (locationId: string): Promise<Array<{id: string, name: string}>> => {
  if (!locationId) {
    logger.warn('No location ID provided for getStocktakeShelves');
    return [];
  }

  // Check cache first
  const cacheKey = `${CACHE_KEYS.SHELVES_PREFIX}${locationId}`;
  const cachedShelves = cache.get<Array<{id: string, name: string}>>(cacheKey);
  
  if (cachedShelves) {
    logger.debug(`Using cached shelves for location ${locationId}`);
    return cachedShelves;
  }

  try {
    const response = await api.get<Array<{id: string, name: string}>>(STOCKTAKE.SHELVES(locationId));

    if (response) {
      // Cache the result
      cache.set(cacheKey, response);
      return response;
    }
    throw new Error(`Failed to fetch shelves for location ${locationId}`);
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error(`Network error fetching shelves for location ${locationId} - server unreachable:`, error);
    } else {
      logger.error(`Error fetching stocktake shelves for location ${locationId}:`, error);
    }
    
    // Return mock shelves if in development
    if (process.env.NODE_ENV !== 'production') {
      logger.info(`Falling back to empty shelves array for location ${locationId}`);
    }
    // Return empty array if failed
    return [];
  }
};

/**
 * Get products for a specific shelf
 */
export const getStocktakeProducts = async (shelfId: string): Promise<Array<StocktakeItem>> => {
  if (!shelfId) {
    logger.warn('No shelf ID provided for getStocktakeProducts');
    return [];
  }

  // Check cache first
  const cacheKey = `${CACHE_KEYS.PRODUCTS_PREFIX}${shelfId}`;
  const cachedProducts = cache.get<Array<StocktakeItem>>(cacheKey);
  
  if (cachedProducts) {
    logger.debug(`Using cached products for shelf ${shelfId}`);
    return cachedProducts;
  }

  try {
    const response = await api.get<Array<StocktakeItem>>(STOCKTAKE.PRODUCTS(shelfId));

    if (response) {
      // Cache the result
      cache.set(cacheKey, response);
      return response;
    }
    throw new Error(`Failed to fetch products for shelf ${shelfId}`);
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error(`Network error fetching products for shelf ${shelfId} - server unreachable:`, error);
    } else {
      logger.error(`Error fetching stocktake products for shelf ${shelfId}:`, error);
    }
    
    // Provide more context in development mode
    if (process.env.NODE_ENV !== 'production') {
      logger.info(`Falling back to empty products array for shelf ${shelfId}`);
    }
    
    // Return empty array if failed
    return [];
  }
};

/**
 * Get stocktake history
 */
export const getStocktakeHistory = async (): Promise<Array<StocktakeSession>> => {
  // Check cache first
  const cachedHistory = cache.get<Array<StocktakeSession>>(CACHE_KEYS.HISTORY);
  if (cachedHistory) {
    logger.debug('Using cached stocktake history');
    return cachedHistory;
  }

  try {
    const response = await api.get<Array<StocktakeSessionResponse>>(STOCKTAKE.HISTORY);

    if (response) {
      // Convert API response format to StocktakeSession
      const sessions = response.map((item: StocktakeSessionResponse) => ({
        id: item.id,
        date: new Date(item.date),
        location: item.location,
        stocktakeBy: item.stocktakeBy,
        approvedBy: item.approvedBy,
        totalItems: item.totalItems,
        itemsWithVariance: item.itemsWithVariance,
        status: item.status,
        attachmentUrl: item.attachmentUrl,
        items: [] // Items are loaded separately
      }));
      
      // Cache the result
      cache.set(CACHE_KEYS.HISTORY, sessions);
      return sessions;
    }
    throw new Error('Failed to fetch stocktake history');
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error('Network error fetching stocktake history - server unreachable:', error);
    } else {
      logger.error('Error fetching stocktake history:', error);
    }
    
    // Return mock history if in development
    if (process.env.NODE_ENV !== 'production') {
      logger.info('Falling back to mock stocktake history data');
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
    throw error;
  }
};

/**
 * Get stocktake history detail by ID
 */
export const getStocktakeHistoryDetail = async (id: string): Promise<StocktakeSession> => {
  if (!id) {
    throw new Error('No stocktake history ID provided');
  }

  // Check cache first
  const cacheKey = `${CACHE_KEYS.HISTORY_DETAIL_PREFIX}${id}`;
  const cachedDetail = cache.get<StocktakeSession>(cacheKey);
  
  if (cachedDetail) {
    logger.debug(`Using cached stocktake history detail for ${id}`);
    return cachedDetail;
  }

  try {
    const response = await api.get<StocktakeSessionResponse>(STOCKTAKE.HISTORY_DETAIL(id));

    if (response) {
      // Convert API response to StocktakeSession
      const detail: StocktakeSession = {
        id: response.id,
        date: new Date(response.date),
        location: response.location,
        stocktakeBy: response.stocktakeBy,
        approvedBy: response.approvedBy,
        totalItems: response.totalItems,
        itemsWithVariance: response.itemsWithVariance,
        status: response.status,
        attachmentUrl: response.attachmentUrl,
        items: response.items || [],
        notes: response.notes
      };
      
      // Cache the result
      cache.set(cacheKey, detail);
      return detail;
    }
    throw new Error(`Failed to fetch stocktake history detail for ID ${id}`);
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error(`Network error fetching stocktake detail for ID ${id} - server unreachable:`, error);
    } else {
      logger.error(`Error fetching stocktake history detail for ID ${id}:`, error);
    }
    
    // In production, we don't have fallbacks for this critical data
    // so we propagate the error to the caller
    throw new Error(`Unable to retrieve stocktake details for ID ${id}: ${error.message}`);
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
    const response = await api.get<Product[]>(PRODUCTS.SEARCH, {
      params: { 
        query: query,
        limit: 10
      }
    });

    if (response) {
      return response;
    }
    
    // Fallback to mock data if API fails
    return mockProducts.filter(
      product =>
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        (product.sku && product.sku.toLowerCase().includes(query.toLowerCase()))
    );
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error('Network error searching products - server unreachable:', error);
    } else {
      logger.error('Error searching products for stocktake:', error);
    }
    
    // Fallback to mock data
    if (process.env.NODE_ENV !== 'production') {
      logger.info(`Using mock data for product search with query: "${query}"`);
      return mockProducts.filter(
        product =>
          product.name.toLowerCase().includes(query.toLowerCase()) ||
          (product.sku && product.sku.toLowerCase().includes(query.toLowerCase()))
      );
    }
    
    throw new Error(`Error searching products: ${error.message}`);
  }
};

/**
 * Save stocktake session
 */
export const saveStocktakeSession = async (session: StocktakeSession): Promise<{success: boolean, id: string}> => {
  // Prepare data for API
  const stocktakeData: Record<string, any> = {
    date: session.date,
    location: session.location,
    stocktakeBy: session.stocktakeBy,
    approvedBy: session.approvedBy,
    items: session.items.map(item => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName,
      sku: item.sku,
      unit: item.unit,
      systemStock: item.systemStock,
      physicalStock: item.physicalStock,
      variance: item.variance,
      hasVariance: item.hasVariance,
      reason: item.reason,
      batchNumber: item.batchNumber,
      expiryDate: item.expiryDate,
      location: item.locationId,
      shelf: item.locationName
    }))
  };
  
  // Add optional properties if they exist
  if (session.notes) {
    stocktakeData.notes = session.notes;
  }

  try {
    const response = await api.post<{id: string}>(STOCKTAKE.BASE, stocktakeData);

    if (response) {
      // Invalidate history cache
      cache.del(CACHE_KEYS.HISTORY);
      
      return {
        success: true,
        id: response.id
      };
    }
    throw new Error('Failed to save stocktake session');
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error('Network error saving stocktake session - server unreachable:', error);
      throw new Error('Network error: Unable to connect to the server. Please check your connection and try again.');
    } else if (error.isAxiosError && error.response) {
      // Handle specific HTTP status codes
      const status = error.response.status;
      if (status === 401 || status === 403) {
        logger.error('Authentication error saving stocktake session:', error);
        throw new Error('Authentication error: Please log in again to continue.');
      } else if (status === 400) {
        logger.error('Validation error saving stocktake session:', error.response.data);
        throw new Error(`Validation error: ${error.response.data?.message || 'The provided data is invalid.'}`);
      } else {
        logger.error('Server error saving stocktake session:', error);
        throw new Error(`Server error: ${error.response.data?.message || 'An unexpected error occurred.'}`);
      }
    } else {
      logger.error('Error saving stocktake session:', error);
      throw new Error(`Error saving stocktake: ${error.message}`);
    }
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
    const response = await api.put(STOCKTAKE.BASE, {
      id,
      status,
      notes,
      approvedBy
    });

    if (response) {
      // Invalidate caches
      cache.del(CACHE_KEYS.HISTORY);
      cache.del(`${CACHE_KEYS.HISTORY_DETAIL_PREFIX}${id}`);
      
      return true;
    }
    throw new Error(`Failed to update stocktake status to ${status}`);
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error(`Network error updating stocktake status to ${status} for ID ${id} - server unreachable:`, error);
      throw new Error('Network error: Unable to connect to the server. Please check your connection and try again.');
    } else if (error.isAxiosError && error.response) {
      // Handle specific HTTP status codes
      const status = error.response.status;
      if (status === 401 || status === 403) {
        logger.error(`Authentication error updating stocktake status for ID ${id}:`, error);
        throw new Error('Authentication error: Please log in again to continue.');
      } else if (status === 400) {
        logger.error(`Validation error updating stocktake status for ID ${id}:`, error.response.data);
        throw new Error(`Validation error: ${error.response.data?.message || 'The provided data is invalid.'}`);
      } else if (status === 404) {
        logger.error(`Stocktake with ID ${id} not found:`, error);
        throw new Error(`Stocktake with ID ${id} was not found. It may have been deleted.`);
      } else {
        logger.error(`Server error updating stocktake status for ID ${id}:`, error);
        throw new Error(`Server error: ${error.response.data?.message || 'An unexpected error occurred.'}`);
      }
    } else {
      logger.error(`Error updating stocktake status for ID ${id}:`, error);
      throw new Error(`Error updating stocktake: ${error.message}`);
    }
  }
};

// Export singleton instance
export const stocktakeApiService = {
  getStocktakeLocations,
  getStocktakeShelves,
  getStocktakeProducts,
  getStocktakeHistory,
  getStocktakeHistoryDetail,
  searchStocktakeProducts,
  saveStocktakeSession,
  updateStocktakeStatus
};

export default stocktakeApiService;
