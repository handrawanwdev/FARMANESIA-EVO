import logger from '@/lib/logger';

/**
 * Error recovery strategy type
 */
export type RecoveryStrategy = 'retry' | 'fallback' | 'abort';

/**
 * Configuration for error recovery
 */
export type ErrorRecoveryConfig = {
  maxRetries: number;
  retryDelay: number;
  fallbackData?: any;
  shouldRetry?: (error: any) => boolean;
  onPartialFailure?: (result: any) => void;
  recoverableStatusCodes?: number[];
};

/**
 * Default recovery configuration
 */
const DEFAULT_CONFIG: ErrorRecoveryConfig = {
  maxRetries: 2,
  retryDelay: 1000,
  recoverableStatusCodes: [429, 503, 504], // Rate limit, Service Unavailable, Gateway Timeout
};

/**
 * Function to handle error recovery for API operations
 * Supports retry, fallback, and abort strategies
 */
export async function withErrorRecovery<T>(
  operation: string,
  fn: () => Promise<T>,
  config: Partial<ErrorRecoveryConfig> = {}
): Promise<T> {
  const fullConfig = { ...DEFAULT_CONFIG, ...config };
  let retryCount = 0;
  
  const executeWithRetry = async (): Promise<T> => {
    try {
      return await fn();
    } catch (error: any) {
      logger.warn(`Error in operation "${operation}" (attempt ${retryCount + 1}/${fullConfig.maxRetries + 1}):`, error);

      // Check if we should retry based on status code or custom logic
      const shouldRetry = 
        retryCount < fullConfig.maxRetries && 
        (
          (error.isAxiosError && 
            fullConfig.recoverableStatusCodes?.includes(error.response?.status)) ||
          (fullConfig.shouldRetry ? fullConfig.shouldRetry(error) : false)
        );
      
      if (shouldRetry) {
        retryCount++;
        logger.info(`Retrying operation "${operation}" in ${fullConfig.retryDelay}ms (attempt ${retryCount + 1}/${fullConfig.maxRetries + 1})`);
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, fullConfig.retryDelay));
        return executeWithRetry();
      } 
      
      // If we have fallback data, use it
      if (fullConfig.fallbackData !== undefined) {
        logger.info(`Using fallback data for operation "${operation}"`);
        return fullConfig.fallbackData as T;
      }
      
      // No recovery possible, rethrow
      throw error;
    }
  };
  
  return executeWithRetry();
}

/**
 * Execute multiple operations and handle partial failures
 * Will continue even if some operations fail, collecting results and errors
 */
export async function executeOperationBatch<T>(
  operations: Array<{ key: string; operation: () => Promise<T> }>,
  config: Partial<ErrorRecoveryConfig> = {}
): Promise<{ results: Record<string, T>; errors: Record<string, Error> }> {
  const results: Record<string, T> = {};
  const errors: Record<string, Error> = {};

  await Promise.all(
    operations.map(async ({ key, operation }) => {
      try {
        results[key] = await withErrorRecovery(key, operation, config);
      } catch (error: any) {
        logger.error(`Operation "${key}" failed:`, error);
        errors[key] = error;
      }
    })
  );

  // If onPartialFailure is provided, call it if we have any errors
  if (Object.keys(errors).length > 0 && config.onPartialFailure) {
    config.onPartialFailure({ results, errors });
  }

  return { results, errors };
}
