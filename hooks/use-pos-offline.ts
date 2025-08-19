import { useState, useEffect, useCallback } from 'react';
import { posOfflineCache, OfflineTransactionStatus } from '@/lib/caching/pos-offline-cache';
import { useToast } from '@/components/ui/use-toast';

interface POSOfflineHookReturn {
  // Connection status
  isOnline: boolean;
  isOfflineMode: boolean;
  
  // Cache management
  initializeCache: () => Promise<void>;
  clearCache: () => Promise<boolean>;
  
  // Transaction methods
  queueOfflineTransaction: (transaction: any) => Promise<string>;
  syncPendingTransactions: () => Promise<{
    success: boolean;
    synced: number;
    failed: number;
    remaining: number;
  }>;
  
  // Data access methods
  getOfflineTransactions: (options?: {
    status?: OfflineTransactionStatus;
    limit?: number;
    offset?: number;
  }) => Promise<any[]>;
  
  getOfflineProducts: (options?: {
    search?: string;
    category?: string;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortDirection?: 'asc' | 'desc';
  }) => Promise<any[]>;
  
  searchOfflineCustomers: (searchTerm: string) => Promise<any[]>;
  
  // Cache data
  cacheProducts: (products: any[]) => Promise<void>;
  cacheCustomers: (customers: any[]) => Promise<void>;
  
  // Cache status
  cacheStats: {
    productCount: number;
    customerCount: number;
    transactionCount: number;
    pendingSync: number;
    lastSync: number | null;
    lastUpdated: number;
    offlineCapable: boolean;
  };
  
  // Loading state
  isLoading: boolean;
}

/**
 * Hook for managing POS offline functionality
 * Provides methods for caching data, handling offline transactions,
 * and synchronizing when back online
 */
export const usePOSOffline = (): POSOfflineHookReturn => {
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [cacheStats, setCacheStats] = useState<POSOfflineHookReturn['cacheStats']>({
    productCount: 0,
    customerCount: 0,
    transactionCount: 0,
    pendingSync: 0,
    lastSync: null,
    lastUpdated: Date.now(),
    offlineCapable: false
  });
  
  const { toast } = useToast();
  
  // Initialize the cache system
  const initializeCache = useCallback(async () => {
    try {
      setIsLoading(true);
      await posOfflineCache.initialize();
      
      // Get initial cache stats
      const stats = await posOfflineCache.getCacheStats();
      setCacheStats(stats);
      
      setIsInitialized(true);
    } catch (error) {
      console.error('Failed to initialize POS offline cache:', error);
      toast({
        title: 'Offline Mode Error',
        description: 'Failed to initialize offline cache. Some features may not work without internet.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);
  
  // Set up network status event listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleOnline = () => {
      setIsOnline(true);
      toast({
        title: 'Connection Restored',
        description: 'You are back online. Syncing pending transactions...',
        variant: 'default',
      });
      
      // Attempt to sync when we're back online
      if (isInitialized) {
        syncPendingTransactions().catch(console.error);
      }
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      toast({
        title: 'You are offline',
        description: 'POS system has switched to offline mode. Transactions will be synced when connectivity is restored.',
        variant: 'destructive',
      });
      
      // Automatically enable offline mode when network is lost
      setIsOfflineMode(true);
    };
    
    const handlePOSNetworkStatus = (event: Event) => {
      const customEvent = event as CustomEvent<{ status: 'online' | 'offline', timestamp: number }>;
      // Handle custom network events from the cache system
      if (customEvent.detail.status === 'online') {
        setIsOnline(true);
      } else {
        setIsOnline(false);
        setIsOfflineMode(true);
      }
    };
    
    // Add event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('pos-network-status', handlePOSNetworkStatus);
    
    // Initialize on mount
    initializeCache();
    
    // Remove event listeners on cleanup
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('pos-network-status', handlePOSNetworkStatus);
    };
  }, [initializeCache, isInitialized, toast]);
  
  // Update cache stats periodically or after operations
  const refreshCacheStats = useCallback(async () => {
    if (!isInitialized) return;
    
    try {
      const stats = await posOfflineCache.getCacheStats();
      setCacheStats(stats);
    } catch (error) {
      console.error('Error refreshing cache stats:', error);
    }
  }, [isInitialized]);
  
  useEffect(() => {
    if (!isInitialized) return;
    
    // Set up periodic refresh of cache stats
    const statsInterval = setInterval(() => {
      refreshCacheStats();
    }, 60000); // Refresh every minute
    
    return () => {
      clearInterval(statsInterval);
    };
  }, [isInitialized, refreshCacheStats]);
  
  // Queue an offline transaction
  const queueOfflineTransaction = useCallback(async (transaction: any): Promise<string> => {
    if (!isInitialized) {
      await initializeCache();
    }
    
    try {
      const offlineId = await posOfflineCache.queueTransaction(transaction);
      
      toast({
        title: 'Transaction Saved',
        description: isOnline 
          ? 'Transaction recorded and will be synced with server.' 
          : 'Transaction saved offline and will sync when connection is restored.',
        variant: 'default',
      });
      
      // Refresh stats after adding a transaction
      refreshCacheStats();
      
      return offlineId;
    } catch (error) {
      console.error('Error queueing offline transaction:', error);
      toast({
        title: 'Transaction Error',
        description: 'Failed to save transaction. Please try again.',
        variant: 'destructive',
      });
      throw error;
    }
  }, [isInitialized, initializeCache, isOnline, refreshCacheStats, toast]);
  
  // Sync pending transactions
  const syncPendingTransactions = useCallback(async () => {
    if (!isInitialized) {
      await initializeCache();
    }
    
    if (!isOnline) {
      return { success: false, synced: 0, failed: 0, remaining: 0 };
    }
    
    try {
      const result = await posOfflineCache.syncPendingTransactions();
      
      // Notify user of sync results if there were transactions to sync
      if (result.synced > 0 || result.failed > 0) {
        toast({
          title: 'Sync Completed',
          description: `Synced ${result.synced} transactions. ${result.failed ? `Failed: ${result.failed}.` : ''} ${result.remaining ? `Remaining: ${result.remaining}.` : ''}`,
          variant: result.failed > 0 ? 'destructive' : 'default',
        });
      }
      
      // Refresh stats after sync
      refreshCacheStats();
      
      return result;
    } catch (error) {
      console.error('Error syncing transactions:', error);
      toast({
        title: 'Sync Failed',
        description: 'Failed to synchronize offline transactions.',
        variant: 'destructive',
      });
      return { success: false, synced: 0, failed: 0, remaining: 0 };
    }
  }, [isInitialized, initializeCache, isOnline, refreshCacheStats, toast]);
  
  // Clear the cache
  const clearCache = useCallback(async (): Promise<boolean> => {
    if (!isInitialized) {
      await initializeCache();
    }
    
    try {
      const result = await posOfflineCache.clearCache();
      
      if (result) {
        toast({
          title: 'Cache Cleared',
          description: 'Product and customer cache has been cleared. Offline transactions remain queued for sync.',
          variant: 'default',
        });
        
        // Refresh stats after clearing
        refreshCacheStats();
      }
      
      return result;
    } catch (error) {
      console.error('Error clearing cache:', error);
      toast({
        title: 'Clear Cache Failed',
        description: 'Failed to clear the offline cache.',
        variant: 'destructive',
      });
      return false;
    }
  }, [isInitialized, initializeCache, refreshCacheStats, toast]);
  
  // Get offline transactions
  const getOfflineTransactions = useCallback(async (options = {}) => {
    if (!isInitialized) {
      await initializeCache();
    }
    
    try {
      return await posOfflineCache.getOfflineTransactions(options);
    } catch (error) {
      console.error('Error getting offline transactions:', error);
      return [];
    }
  }, [isInitialized, initializeCache]);
  
  // Get cached products
  const getOfflineProducts = useCallback(async (options = {}) => {
    if (!isInitialized) {
      await initializeCache();
    }
    
    try {
      return await posOfflineCache.getCachedProducts(options);
    } catch (error) {
      console.error('Error getting cached products:', error);
      return [];
    }
  }, [isInitialized, initializeCache]);
  
  // Search cached customers
  const searchOfflineCustomers = useCallback(async (searchTerm: string) => {
    if (!isInitialized) {
      await initializeCache();
    }
    
    try {
      return await posOfflineCache.searchCustomers(searchTerm);
    } catch (error) {
      console.error('Error searching cached customers:', error);
      return [];
    }
  }, [isInitialized, initializeCache]);
  
  // Cache products for offline use
  const cacheProducts = useCallback(async (products: any[]) => {
    if (!isInitialized) {
      await initializeCache();
    }
    
    try {
      await posOfflineCache.cacheProducts(products);
      refreshCacheStats();
    } catch (error) {
      console.error('Error caching products:', error);
      toast({
        title: 'Cache Error',
        description: 'Failed to cache products for offline use.',
        variant: 'destructive',
      });
    }
  }, [isInitialized, initializeCache, refreshCacheStats, toast]);
  
  // Cache customers for offline use
  const cacheCustomers = useCallback(async (customers: any[]) => {
    if (!isInitialized) {
      await initializeCache();
    }
    
    try {
      await posOfflineCache.cacheCustomers(customers);
      refreshCacheStats();
    } catch (error) {
      console.error('Error caching customers:', error);
      toast({
        title: 'Cache Error',
        description: 'Failed to cache customers for offline use.',
        variant: 'destructive',
      });
    }
  }, [isInitialized, initializeCache, refreshCacheStats, toast]);
  
  return {
    // Connection status
    isOnline,
    isOfflineMode,
    
    // Cache management
    initializeCache,
    clearCache,
    
    // Transaction methods
    queueOfflineTransaction,
    syncPendingTransactions,
    
    // Data access methods
    getOfflineTransactions,
    getOfflineProducts,
    searchOfflineCustomers,
    
    // Cache data
    cacheProducts,
    cacheCustomers,
    
    // Cache status
    cacheStats,
    
    // Loading state
    isLoading
  };
};
