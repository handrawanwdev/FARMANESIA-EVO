/**
 * Data Fetching Hook
 * Mengimplementasikan pola "Data Mock First" FARMANESIA-EVO dengan SWR
 * untuk memastikan UI responsive dan resilient terhadap error
 */

import useSWR, { SWRConfiguration, SWRResponse } from 'swr';
import { useState, useEffect } from 'react';
import { get } from '@/utils/apiFetcher';
import { useNotifications, useErrorHandling } from '@/contexts/GlobalStateContext';
import { logger } from '@/server/monitoring';

const hookLogger = logger.child({ service: 'data-fetching-hook' });

interface UseDataProps<T, E = any> extends SWRConfiguration {
  url: string;
  mockData: T;
  initialData?: T;
  dependencies?: any[];
  errorHandler?: (error: E) => void;
  transformData?: (data: any) => T;
  skipFetch?: boolean;
  enableNotifications?: boolean;
}

interface UseDataResponse<T, E = any> extends Omit<SWRResponse<T, E>, 'data'> {
  data: T;
  isUsingMock: boolean;
  refetchData: () => void;
}

/**
 * Fetches data with "Data Mock First" pattern
 * Memastikan UI selalu memiliki data (mock atau real) dan tidak blank
 */
export function useData<T, E = any>({
  url,
  mockData,
  initialData,
  dependencies = [],
  errorHandler,
  transformData,
  skipFetch = false,
  enableNotifications = false,
  ...config
}: UseDataProps<T, E>): UseDataResponse<T, E> {
  // Initial state menggunakan mock data atau initial data
  const [localData, setLocalData] = useState<T>(initialData || mockData);
  const [isUsingMock, setIsUsingMock] = useState<boolean>(initialData ? false : true);
  
  // Error handling dari context
  const { addError } = useErrorHandling();
  const { notifyError, notifySuccess } = useNotifications();

  // Default fetcher yang menggunakan utils/apiFetcher
  const defaultFetcher = async (url: string) => {
    const response = await get<T>(url);
    
    if (!response.success) {
      throw new Error(response.error || 'Failed to fetch data');
    }
    
    // Jika data berasal dari mock, set flag
    if (response.isMock) {
      setIsUsingMock(true);
    } else {
      setIsUsingMock(false);
    }
    
    // Transform data jika perlu
    if (transformData) {
      return transformData(response.data);
    }
    
    return response.data;
  };
  
  // Gunakan SWR dengan conditional fetching
  const swr = useSWR<T, E>(
    // Skip fetching jika skipFetch true
    skipFetch ? null : url,
    defaultFetcher,
    {
      ...config,
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      onError: (error: E) => {
        // Log error
        hookLogger.error(`Data fetch error for ${url}`, { error });
        
        // Custom error handler jika ada
        if (errorHandler) {
          errorHandler(error);
        }
        
        // Add error to global state
        if (error instanceof Error) {
          addError({
            source: url,
            message: error.message
          });
          
          // Show notification if enabled
          if (enableNotifications) {
            notifyError(`Error fetching data: ${error.message}`);
          }
        }
        
        // Gunakan mock data sebagai fallback
        setLocalData(mockData);
        setIsUsingMock(true);
      },
      onSuccess: (data: T) => {
        // Update local data
        setLocalData(data);
        setIsUsingMock(false);
        
        // Notification if requested
        if (enableNotifications) {
          notifySuccess('Data fetched successfully');
        }
        
        // Call onSuccess if provided
        if (config.onSuccess) {
          config.onSuccess(data);
        }
      }
    }
  );
  
  // Listen to dependencies changes untuk refresh data
  useEffect(() => {
    if (!skipFetch) {
      swr.mutate();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
  
  // Return merged result
  return {
    ...swr,
    data: swr.data || localData,
    isUsingMock,
    refetchData: () => swr.mutate()
  };
}

/**
 * Hook untuk caching data menggunakan local storage
 */
export function useCachedData<T>({
  url,
  mockData,
  cacheKey,
  cacheDuration = 5 * 60 * 1000, // 5 minutes default
  ...config
}: UseDataProps<T> & { cacheKey: string; cacheDuration?: number }) {
  // Check for cached data
  const getCachedData = (): { data: T | null; timestamp: number } => {
    try {
      const cached = localStorage.getItem(`farmanesia-cache:${cacheKey}`);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        return { data, timestamp };
      }
    } catch (error) {
      hookLogger.error(`Error getting cached data: ${cacheKey}`, { error });
    }
    return { data: null, timestamp: 0 };
  };
  
  // Save to cache
  const saveToCache = (data: T) => {
    try {
      localStorage.setItem(
        `farmanesia-cache:${cacheKey}`,
        JSON.stringify({
          data,
          timestamp: Date.now()
        })
      );
    } catch (error) {
      hookLogger.error(`Error saving data to cache: ${cacheKey}`, { error });
    }
  };
  
  // Get cached data
  const { data: cachedData, timestamp } = getCachedData();
  const isCacheValid = cachedData && (Date.now() - timestamp < cacheDuration);
  
  // Use regular hook with initialData from cache
  const result = useData<T>({
    url,
    mockData,
    initialData: isCacheValid ? cachedData : undefined,
    skipFetch: isCacheValid,
    ...config,
    onSuccess: (data) => {
      // Save to cache on successful fetch
      saveToCache(data);
      
      // Call original onSuccess if provided
      if (config.onSuccess) {
        config.onSuccess(data);
      }
    }
  });
  
  return {
    ...result,
    clearCache: () => {
      localStorage.removeItem(`farmanesia-cache:${cacheKey}`);
      result.refetchData();
    }
  };
}
