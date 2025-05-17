/**
 * Utility function to create a timeout promise
 * @param ms Timeout in milliseconds
 * @param message Custom error message (optional)
 * @returns A promise that rejects after the specified timeout
 */
export function createTimeout(ms: number, message: string = 'Operation timed out'): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error(`${message} after ${ms}ms`));
    }, ms);
  });
}

/**
 * Default timeout values for different types of operations
 */
export const TIMEOUTS = {
  SHORT: 5000,      // 5 seconds - for simple database queries
  MEDIUM: 10000,    // 10 seconds - for moderate operations
  LONG: 30000,      // 30 seconds - for complex operations
  VERY_LONG: 60000  // 60 seconds - for very complex operations
} as const;

/**
 * Creates a race between a promise and a timeout
 * @param promise The promise to race
 * @param ms Timeout in milliseconds
 * @param message Custom error message (optional)
 * @returns The result of the promise if it resolves before the timeout
 * @throws Error if the promise takes longer than the specified timeout
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  ms: number = TIMEOUTS.MEDIUM,
  message?: string
): Promise<T> {
  return Promise.race([
    promise,
    createTimeout(ms, message)
  ]);
}

export default {
  createTimeout,
  withTimeout,
  TIMEOUTS
};
