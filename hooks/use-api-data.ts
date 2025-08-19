import { useState, useEffect } from 'react';
import * as dataFetcher from '@/utils/data-fetcher';

type ApiState<T> = {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
};

/**
 * Hook for fetching data from API endpoints
 * Provides loading state, error handling, and refetching capability
 * 
 * @param fetchFn - Function to fetch data from API
 * @param dependencies - Optional array of dependencies to trigger refetching
 * @returns ApiState with data, loading state, error, and refetch function
 */
export function useApiData<T>(
  fetchFn: () => Promise<T>,
  dependencies: any[] = []
): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err: any) {
      setError(err instanceof Error ? err : new Error(err.message || 'Unknown error'));
      console.error('Error fetching data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  return { data, isLoading, error, refetch: fetchData };
}

/**
 * Pre-configured hooks for common API endpoints
 */

export const useProducts = (params?: Parameters<typeof dataFetcher.fetchProducts>[0]) => {
  return useApiData(() => dataFetcher.fetchProducts(params), [
    params?.search,
    params?.category,
    params?.page,
    params?.limit,
    params?.lowStock,
    params?.sortBy,
    params?.sortOrder
  ]);
};

export const useProductById = (id: string) => {
  return useApiData(() => dataFetcher.fetchProductById(id), [id]);
};

export const useLowStockProducts = () => {
  return useApiData(() => dataFetcher.fetchLowStockProducts(), []);
};

export const useInventoryMovements = (params?: Parameters<typeof dataFetcher.fetchInventoryMovements>[0]) => {
  return useApiData(() => dataFetcher.fetchInventoryMovements(params), [
    params?.type,
    params?.productId,
    params?.startDate,
    params?.endDate,
    params?.search,
    params?.page,
    params?.limit
  ]);
};

export const useCustomers = (params?: Parameters<typeof dataFetcher.fetchCustomers>[0]) => {
  return useApiData(() => dataFetcher.fetchCustomers(params), [
    params?.search,
    params?.page,
    params?.limit
  ]);
};

export const useTransactions = (params?: Parameters<typeof dataFetcher.fetchTransactions>[0]) => {
  return useApiData(() => dataFetcher.fetchTransactions(params), [
    params?.startDate,
    params?.endDate,
    params?.status,
    params?.page,
    params?.limit
  ]);
};

export const useFinanceSummary = () => {
  return useApiData(() => dataFetcher.fetchFinanceSummary(), []);
};

export const useFinanceLedger = (params?: Parameters<typeof dataFetcher.fetchFinanceLedger>[0]) => {
  return useApiData(() => dataFetcher.fetchFinanceLedger(params), [
    params?.startDate,
    params?.endDate,
    params?.type,
    params?.page,
    params?.limit
  ]);
};
