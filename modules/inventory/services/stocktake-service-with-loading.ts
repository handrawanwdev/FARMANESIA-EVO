import { stocktakeApiService } from './stocktake-api-service';
import { StocktakeSession, StocktakeItem } from './stocktake-service';
import { Product } from '../types';
import { LoadingOperations, useLoadingState } from '../hooks/use-loading-state';

/**
 * A wrapper around stocktakeApiService that provides loading state management
 * This allows components to easily show loading indicators during API operations
 */
export function useStocktakeServiceWithLoading() {
  const {
    isLoading,
    isAnyLoading,
    withLoading
  } = useLoadingState();

  /**
   * Get stocktake locations with loading state
   */
  const getStocktakeLocations = async () => {
    return withLoading(
      LoadingOperations.FETCH_LOCATIONS,
      () => stocktakeApiService.getStocktakeLocations()
    );
  };

  /**
   * Get stocktake shelves with loading state
   */
  const getStocktakeShelves = async (locationId: string) => {
    return withLoading(
      LoadingOperations.FETCH_SHELVES,
      () => stocktakeApiService.getStocktakeShelves(locationId)
    );
  };

  /**
   * Get stocktake products with loading state
   */
  const getStocktakeProducts = async (shelfId: string) => {
    return withLoading(
      LoadingOperations.FETCH_PRODUCTS,
      () => stocktakeApiService.getStocktakeProducts(shelfId)
    );
  };

  /**
   * Get stocktake history with loading state
   */
  const getStocktakeHistory = async () => {
    return withLoading(
      LoadingOperations.FETCH_HISTORY,
      () => stocktakeApiService.getStocktakeHistory()
    );
  };

  /**
   * Get stocktake history detail with loading state
   */
  const getStocktakeHistoryDetail = async (id: string) => {
    return withLoading(
      LoadingOperations.FETCH_HISTORY_DETAIL,
      () => stocktakeApiService.getStocktakeHistoryDetail(id)
    );
  };

  /**
   * Search products with loading state
   */
  const searchStocktakeProducts = async (query: string) => {
    return withLoading(
      LoadingOperations.SEARCH_PRODUCTS,
      () => stocktakeApiService.searchStocktakeProducts(query)
    );
  };

  /**
   * Save stocktake session with loading state
   */
  const saveStocktakeSession = async (session: StocktakeSession) => {
    return withLoading(
      LoadingOperations.SAVE_SESSION,
      () => stocktakeApiService.saveStocktakeSession(session)
    );
  };

  /**
   * Update stocktake status with loading state
   */
  const updateStocktakeStatus = async (
    id: string,
    status: 'completed' | 'investigation' | 'pending' | 'cancelled',
    notes?: string,
    approvedBy?: string
  ) => {
    return withLoading(
      LoadingOperations.UPDATE_STATUS,
      () => stocktakeApiService.updateStocktakeStatus(id, status, notes, approvedBy)
    );
  };

  return {
    // Loading state getters
    isLoading,
    isAnyLoading,
    isLoadingLocations: () => isLoading(LoadingOperations.FETCH_LOCATIONS),
    isLoadingShelves: () => isLoading(LoadingOperations.FETCH_SHELVES),
    isLoadingProducts: () => isLoading(LoadingOperations.FETCH_PRODUCTS),
    isLoadingHistory: () => isLoading(LoadingOperations.FETCH_HISTORY),
    isLoadingHistoryDetail: () => isLoading(LoadingOperations.FETCH_HISTORY_DETAIL),
    isSearchingProducts: () => isLoading(LoadingOperations.SEARCH_PRODUCTS),
    isSavingSession: () => isLoading(LoadingOperations.SAVE_SESSION),
    isUpdatingStatus: () => isLoading(LoadingOperations.UPDATE_STATUS),
    
    // Service methods with loading states
    getStocktakeLocations,
    getStocktakeShelves,
    getStocktakeProducts,
    getStocktakeHistory,
    getStocktakeHistoryDetail,
    searchStocktakeProducts,
    saveStocktakeSession,
    updateStocktakeStatus,
  };
}
