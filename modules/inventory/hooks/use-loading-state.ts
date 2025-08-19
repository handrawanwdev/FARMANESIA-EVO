import { useState, useCallback } from 'react';

/**
 * Loading state type definition for specific operations
 */
export type LoadingState = {
  [key: string]: boolean;
};

/**
 * Hook for managing loading states of different operations
 * 
 * @returns Object with loading states and helper methods
 */
export function useLoadingState() {
  const [loadingStates, setLoadingStates] = useState<LoadingState>({});

  /**
   * Start loading for a specific operation
   */
  const startLoading = useCallback((operation: string) => {
    setLoadingStates(prev => ({ ...prev, [operation]: true }));
  }, []);

  /**
   * Stop loading for a specific operation
   */
  const stopLoading = useCallback((operation: string) => {
    setLoadingStates(prev => ({ ...prev, [operation]: false }));
  }, []);

  /**
   * Check if a specific operation is loading
   */
  const isLoading = useCallback((operation: string) => {
    return !!loadingStates[operation];
  }, [loadingStates]);

  /**
   * Check if any operation is currently loading
   */
  const isAnyLoading = useCallback(() => {
    return Object.values(loadingStates).some(state => state);
  }, [loadingStates]);

  /**
   * Wrap an async function with loading state management
   */
  const withLoading = useCallback(<T>(operation: string, fn: () => Promise<T>): Promise<T> => {
    startLoading(operation);
    return fn()
      .finally(() => {
        stopLoading(operation);
      });
  }, [startLoading, stopLoading]);

  return {
    loadingStates,
    startLoading,
    stopLoading,
    isLoading,
    isAnyLoading,
    withLoading
  };
}

/**
 * Common operation names for inventory module
 */
export const LoadingOperations = {
  FETCH_LOCATIONS: 'fetch_locations',
  FETCH_SHELVES: 'fetch_shelves',
  FETCH_PRODUCTS: 'fetch_products',
  FETCH_HISTORY: 'fetch_history',
  FETCH_HISTORY_DETAIL: 'fetch_history_detail',
  SEARCH_PRODUCTS: 'search_products',
  SAVE_SESSION: 'save_session',
  UPDATE_STATUS: 'update_status',
};
