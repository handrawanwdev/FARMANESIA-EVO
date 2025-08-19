import { Sequelize, Options } from 'sequelize';
import { getLogger } from '../utils/logger';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const logger = getLogger('Database');

// Database configuration
const dbConfig: Options = {
  host: process.env.DB_HOST || 'localhost',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'farmanesia_db',
  dialect: 'postgres',
  logging: (msg) => logger.debug(msg),
  pool: {
    max: parseInt(process.env.DB_POOL_MAX || '20', 10),
    min: parseInt(process.env.DB_POOL_MIN || '5', 10),
    acquire: 60000, // 60 seconds
    idle: 10000 // 10 seconds
  },
  retry: {
    max: 3,
    match: [
      /SequelizeConnectionError/,
      /SequelizeConnectionRefusedError/,
      /SequelizeHostNotFoundError/,
      /SequelizeHostNotReachableError/,
      /SequelizeInvalidConnectionError/,
      /SequelizeConnectionTimedOutError/,
      /TimeoutError/,
      /ConnectionAcquireTimeoutError/
    ]
  },
  dialectOptions: {
    connectTimeout: 30000, // 30 seconds
    statement_timeout: 60000, // 1 minute
    idle_in_transaction_session_timeout: 60000 // 1 minute
  },
  timezone: '+07:00'
};

// Create Sequelize instance
const sequelize = new Sequelize(dbConfig);

/**
 * Initialize the database connection
 * @param retries Number of retries in case of connection failure
 * @param delay Delay between retries in milliseconds
 * @returns Promise that resolves when the connection is established
 */
export async function initializeDatabase(retries = 5, delay = 5000): Promise<Sequelize> {
  let currentRetry = 0;
  let lastError: Error | null = null;
  
  while (currentRetry < retries) {
    try {
      logger.info(`Attempting to connect to the database (attempt ${currentRetry + 1}/${retries})...`);
      
      await sequelize.authenticate();
      
      logger.info('Database connection established successfully.');
      return sequelize;
    } catch (error) {
      lastError = error as Error;
      
      logger.error({
        error,
        attempt: currentRetry + 1,
        totalAttempts: retries
      }, `Database connection attempt ${currentRetry + 1} failed: ${(error as Error).message}`);
      
      currentRetry++;
      
      if (currentRetry < retries) {
        logger.info(`Waiting ${delay}ms before next connection attempt...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  logger.error(`Failed to connect to the database after ${retries} attempts. Last error: ${lastError?.message}`);
  throw new Error(`Database connection failed after ${retries} attempts: ${lastError?.message}`);
}

/**
 * Close the database connection gracefully
 */
export async function closeDatabase(): Promise<void> {
  try {
    await sequelize.close();
    logger.info('Database connection closed successfully.');
  } catch (error) {
    logger.error({ error }, `Failed to close database connection: ${(error as Error).message}`);
    throw error;
  }
}

/**
 * Get the health status of the database
 * @returns Object containing database status
 */
export async function getDatabaseHealth(): Promise<{ status: string; responseTime: number; error?: string }> {
  const startTime = Date.now();
  
  try {
    await sequelize.authenticate({ logging: false } as any); // Cast as any to support timeout
    
    return {
      status: 'ok',
      responseTime: Date.now() - startTime
    };
  } catch (error) {
    logger.error({ error }, 'Database health check failed');
    
    return {
      status: 'error',
      responseTime: Date.now() - startTime,
      error: (error as Error).message
    };
  }
}

export { sequelize };

// Handle process termination
process.on('SIGINT', async () => {
  logger.info('SIGINT signal received. Closing database connections...');
  await closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received. Closing database connections...');
  await closeDatabase();
  process.exit(0);
});

// Default export
export default sequelize;
