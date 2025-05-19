import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Transaction, PaginatedResponse, QueryOptions } from '../types';
import financeService from '../services/financeService';

export const useTransactions = (options: QueryOptions = {}) => {
  const [page, setPage] = useState(options.page || 1);
  const [pageSize, setPageSize] = useState(options.pageSize || 10);
  const [filters, setFilters] = useState(options.filters || []);
  const [sort, setSort] = useState(options.sort || []);
  const [search, setSearch] = useState(options.search || '');

  const queryKey = ['transactions', { page, pageSize, filters, sort, search }];

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery<PaginatedResponse<Transaction>, Error>(
    queryKey,
    () => financeService.getTransactions({ page, pageSize, filters, sort, search }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
    }
  );

  const queryClient = useQueryClient();

  const createTransaction = useMutation(
    (newTransaction: Partial<Transaction>) => financeService.createTransaction(newTransaction),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('transactions');
      },
    }
  );

  const updateTransaction = useMutation(
    ({ id, data }: { id: string; data: Partial<Transaction> }) =>
      financeService.updateTransaction(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('transactions');
      },
    }
  );

  const deleteTransaction = useMutation(
    (id: string) => financeService.deleteTransaction(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('transactions');
      },
    }
  );

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1); // Reset to first page when page size changes
  }, []);

  const handleFilterChange = useCallback((newFilters: any[]) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page when filters change
  }, []);

  const handleSortChange = useCallback((newSort: any[]) => {
    setSort(newSort);
  }, []);

  const handleSearch = useCallback((searchTerm: string) => {
    setSearch(searchTerm);
    setPage(1); // Reset to first page when search changes
  }, []); 

  return {
    transactions: data?.data || [],
    pagination: data?.pagination || {
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    },
    isLoading,
    isFetching,
    error,
    refetch,
    page,
    pageSize,
    filters,
    sort,
    search,
    setPage: handlePageChange,
    setPageSize: handlePageSizeChange,
    setFilters: handleFilterChange,
    setSort: handleSortChange,
    setSearch: handleSearch,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
};

export const useTransaction = (id: string) => {
  const {
    data: transaction,
    isLoading,
    error,
    refetch,
  } = useQuery<Transaction, Error>(
    ['transaction', id],
    () => financeService.getTransactionById(id),
    {
      enabled: !!id,
    }
  );

  return {
    transaction,
    isLoading,
    error,
    refetch,
  };
};
