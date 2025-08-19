import logger from '@/lib/logger';
import { mockReceipts, Product } from '../types';
import NodeCache from 'node-cache';
import api from '@/utils/api-client';
import { RECEIPTS } from '../constants/api-endpoints';
import { withErrorRecovery } from './recovery-handler';

/**
 * Receipt item type for inventory receipts
 */
export type ReceiptItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber?: string;
  quantity: number;
  expiryDate?: Date;
  unitPrice: number;
  unitOfMeasure: string;
  notes?: string;
};

/**
 * Receipt detail type for inventory receipts
 */
export type ReceiptDetail = {
  id: string;
  date: Date;
  supplierName: string;
  supplierInvoice: string;
  receivedBy: string;
  totalItems: number;
  status: 'pending' | 'completed' | 'cancelled';
  items: ReceiptItem[];
  notes?: string;
  attachmentUrl?: string;
};

/**
 * Response type for receipt API responses
 */
export type ReceiptDetailResponse = {
  id: string;
  date: string | Date;
  supplierName: string;
  supplierInvoice: string;
  receivedBy: string;
  totalItems: number;
  status: 'pending' | 'completed' | 'cancelled';
  items: ReceiptItem[];
  notes?: string;
  attachmentUrl?: string;
};

// Cache configuration
const cache = new NodeCache({ 
  stdTTL: 300, // 5 minutes standard TTL
  checkperiod: 60 // Check for expired keys every 1 minute
});

// Constants
const CACHE_KEYS = {
  HISTORY: 'receipt_history',
  DETAIL_PREFIX: 'receipt_detail_',
};

/**
 * API service for receipt operations
 * Implements all backend API interactions for the receipt module
 * using centralized endpoint configuration from api-endpoints.ts
 */
export const getReceiptHistory = async (): Promise<Array<ReceiptDetail>> => {
  // Check cache first
  const cachedHistory = cache.get<Array<ReceiptDetail>>(CACHE_KEYS.HISTORY);
  if (cachedHistory) {
    logger.debug('Using cached receipt history');
    return cachedHistory;
  }

  try {
    const response = await withErrorRecovery<Array<ReceiptDetailResponse>>(
      'getReceiptHistory',
      () => api.get<Array<ReceiptDetailResponse>>(RECEIPTS.HISTORY),
      { maxRetries: 1 }
    );

    if (response) {
      // Convert API response format to ReceiptDetail
      const receipts = response.map((item: ReceiptDetailResponse) => ({
        ...item,
        date: new Date(item.date)
      }));
      
      // Cache the result
      cache.set(CACHE_KEYS.HISTORY, receipts);
      return receipts;
    }
    throw new Error('Failed to fetch receipt history');
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error('Network error fetching receipt history - server unreachable:', error);
    } else {
      logger.error('Error fetching receipt history:', error);
    }
    
    // Return mock history if in development
    if (process.env.NODE_ENV !== 'production') {
      logger.info('Falling back to mock receipt history data');
      return mockReceipts.map(receipt => ({
        ...receipt,
        date: new Date(receipt.date)
      }));
    }
    throw error;
  }
};

/**
 * Get receipt history detail by ID
 */
export const getReceiptDetail = async (id: string): Promise<ReceiptDetail> => {
  if (!id) {
    throw new Error('Receipt ID is required');
  }
  
  // Check cache first
  const cacheKey = `${CACHE_KEYS.DETAIL_PREFIX}${id}`;
  const cachedDetail = cache.get<ReceiptDetail>(cacheKey);
  
  if (cachedDetail) {
    logger.debug(`Using cached receipt detail for ${id}`);
    return cachedDetail;
  }

  try {
    const response = await withErrorRecovery<ReceiptDetailResponse>(
      'getReceiptDetail',
      () => api.get<ReceiptDetailResponse>(RECEIPTS.DETAIL(id)),
      { maxRetries: 1 }
    );

    if (response) {
      // Convert API response to ReceiptDetail
      const detail: ReceiptDetail = {
        ...response,
        date: new Date(response.date)
      };
      
      // Cache the result
      cache.set(cacheKey, detail);
      return detail;
    }
    throw new Error(`Failed to fetch receipt detail for ID ${id}`);
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error(`Network error fetching receipt detail for ID ${id} - server unreachable:`, error);
    } else {
      logger.error(`Error fetching receipt detail for ID ${id}:`, error);
    }
    
    // In production, we don't have fallbacks for this critical data
    // so we propagate the error to the caller
    throw new Error(`Unable to retrieve receipt details for ID ${id}: ${error.message}`);
  }
};

/**
 * Update receipt status
 */
export const updateReceiptStatus = async (
  id: string,
  status: 'pending' | 'completed' | 'cancelled',
  notes?: string
): Promise<boolean> => {
  try {
    const response = await withErrorRecovery<any>(
      'updateReceiptStatus',
      () => api.put(RECEIPTS.BASE, {
        id,
        status,
        notes
      }),
      { maxRetries: 1 }
    );

    if (response) {
      // Invalidate caches
      cache.del(CACHE_KEYS.HISTORY);
      cache.del(`${CACHE_KEYS.DETAIL_PREFIX}${id}`);
      
      return true;
    }
    throw new Error(`Failed to update receipt status to ${status}`);
  } catch (error: any) {
    // Check if this is a network error
    if (error.isAxiosError && !error.response) {
      logger.error(`Network error updating receipt status to ${status} for ID ${id} - server unreachable:`, error);
      throw new Error('Network error: Unable to connect to the server. Please check your connection and try again.');
    } else if (error.isAxiosError && error.response) {
      // Handle specific HTTP status codes
      const status = error.response.status;
      if (status === 401 || status === 403) {
        logger.error(`Authentication error updating receipt status for ID ${id}:`, error);
        throw new Error('Authentication error: Please log in again to continue.');
      } else if (status === 400) {
        logger.error(`Validation error updating receipt status for ID ${id}:`, error.response.data);
        throw new Error(`Validation error: ${error.response.data?.message || 'The provided data is invalid.'}`);
      } else if (status === 404) {
        logger.error(`Receipt with ID ${id} not found:`, error);
        throw new Error(`Receipt with ID ${id} was not found. It may have been deleted.`);
      } else {
        logger.error(`Server error updating receipt status for ID ${id}:`, error);
        throw new Error(`Server error: ${error.response.data?.message || 'An unexpected error occurred.'}`);
      }
    } else {
      logger.error(`Error updating receipt status for ID ${id}:`, error);
      throw new Error(`Error updating receipt: ${error.message}`);
    }
  }
};

// Export singleton instance
export const receiptApiService = {
  getReceiptHistory,
  getReceiptDetail,
  updateReceiptStatus
};
