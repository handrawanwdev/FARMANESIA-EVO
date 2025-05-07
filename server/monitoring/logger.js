/**
 * Simple logger utility for FARMANESIA-EVO API services
 * Used for consistent error and info logging across the application
 */

const logger = {
  /**
   * Log info messages
   * @param {string} message - Log message
   * @param {Object} data - Optional data to include in the log
   */
  info: (message, data = {}) => {
    console.log(`[INFO] ${message}`, data);
  },

  /**
   * Log warning messages
   * @param {string} message - Warning message
   * @param {Object} data - Optional data to include in the log
   */
  warn: (message, data = {}) => {
    console.warn(`[WARNING] ${message}`, data);
  },

  /**
   * Log error messages
   * @param {string} message - Error message
   * @param {Object} data - Optional data to include in the error log
   */
  error: (message, data = {}) => {
    console.error(`[ERROR] ${message}`, data);
    
    // If there's an error object, extract and format it
    if (data.error) {
      const errorDetails = data.error instanceof Error
        ? {
            message: data.error.message,
            stack: data.error.stack,
            ...data.error
          }
        : data.error;
        
      console.error(`[ERROR_DETAILS]`, errorDetails);
    }
  },

  /**
   * Log debug messages (only in development)
   * @param {string} message - Debug message
   * @param {Object} data - Optional data to include in the debug log
   */
  debug: (message, data = {}) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(`[DEBUG] ${message}`, data);
    }
  }
};

module.exports = logger;
