import { stocktakeApiService } from './stocktake-api-service';
import { executeOperationBatch } from './recovery-handler';
import logger from '@/lib/logger';
import { StocktakeItem } from './stocktake-service';

/**
 * Batch load shelves for multiple locations in parallel
 * Will continue even if some locations fail, collecting results and errors
 */
export async function batchLoadShelves(locationIds: string[]): Promise<{
  results: Record<string, Array<{id: string, name: string}>>;
  errors: Record<string, Error>;
}> {
  return executeOperationBatch(
    locationIds.map(locationId => ({
      key: locationId,
      operation: () => stocktakeApiService.getStocktakeShelves(locationId)
    })),
    {
      maxRetries: 1,
      retryDelay: 500,
      onPartialFailure: ({ results, errors }) => {
        logger.warn(`Partial failure loading shelves. ${Object.keys(errors).length} failures out of ${locationIds.length} locations`, errors);
      }
    }
  );
}

/**
 * Batch load products for multiple shelves in parallel
 * Will continue even if some shelves fail, collecting results and errors
 */
export async function batchLoadProducts(shelfIds: string[]): Promise<{
  results: Record<string, StocktakeItem[]>;
  errors: Record<string, Error>;
}> {
  return executeOperationBatch(
    shelfIds.map(shelfId => ({
      key: shelfId,
      operation: () => stocktakeApiService.getStocktakeProducts(shelfId)
    })),
    {
      maxRetries: 1,
      retryDelay: 500,
      onPartialFailure: ({ results, errors }) => {
        logger.warn(`Partial failure loading products. ${Object.keys(errors).length} failures out of ${shelfIds.length} shelves`, errors);
      }
    }
  );
}

/**
 * Load all products across all locations in a single call
 * Uses batch operations with resilience to partial failures
 */
export async function loadAllLocationProducts(locationIds: string[]): Promise<{
  shelfResults: Record<string, Array<{id: string, name: string}>>;
  productResults: Record<string, StocktakeItem[]>;
  shelfErrors: Record<string, Error>;
  productErrors: Record<string, Error>;
}> {
  // First load all shelves
  const { results: shelfResults, errors: shelfErrors } = await batchLoadShelves(locationIds);
  
  // Extract all shelf IDs from successful results
  const allShelfIds = Object.values(shelfResults)
    .flat()
    .map(shelf => shelf.id);
    
  // Now load products for all shelves
  const { results: productResults, errors: productErrors } = await batchLoadProducts(allShelfIds);
  
  return {
    shelfResults,
    shelfErrors,
    productResults,
    productErrors
  };
}
