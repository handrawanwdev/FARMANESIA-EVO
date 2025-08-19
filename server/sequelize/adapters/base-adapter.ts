import { Model, ModelStatic, Op, Transaction, WhereOptions } from 'sequelize';
import { getLogger } from '../../utils/logger';

const logger = getLogger('BaseAdapter');
const DEFAULT_TIMEOUT = 15000; // 15 seconds

/**
 * Base adapter interface for all models
 */
export interface BaseAdapterInterface<T extends Model> {
  findById(id: string | number, options?: AdapterOptions): Promise<T | null>;
  findAll(query?: AdapterQuery, options?: AdapterOptions): Promise<T[]>;
  count(query?: AdapterQuery, options?: AdapterOptions): Promise<number>;
  create(data: any, options?: AdapterOptions): Promise<T>;
  update(id: string | number, data: any, options?: AdapterOptions): Promise<T | null>;
  delete(id: string | number, options?: AdapterOptions): Promise<boolean>;
  transaction<R>(callback: (transaction: Transaction) => Promise<R>): Promise<R>;
}

/**
 * Query options for adapter methods
 */
export interface AdapterQuery {
  where?: WhereOptions;
  limit?: number;
  offset?: number;
  order?: [string, 'ASC' | 'DESC'][];
  include?: any[];
  searchText?: string;
  searchFields?: string[];
  dateRange?: {
    field: string;
    start: Date;
    end: Date;
  };
}

/**
 * Options for adapter methods
 */
export interface AdapterOptions {
  transaction?: Transaction;
  timeout?: number;
  tenantId?: string;
  userId?: string;
  include?: any[];
}

/**
 * Base adapter class for all Sequelize models
 */
export class BaseAdapter<T extends Model> implements BaseAdapterInterface<T> {
  protected model: ModelStatic<T>;
  protected defaultTimeout: number;
  protected searchableFields: string[];
  protected name: string;

  /**
   * Create a new base adapter instance
   * @param model The Sequelize model
   * @param searchableFields Fields that can be used for text search
   * @param name Name for logging purposes
   */
  constructor(model: ModelStatic<T>, searchableFields: string[] = [], name: string) {
    this.model = model;
    this.defaultTimeout = DEFAULT_TIMEOUT;
    this.searchableFields = searchableFields;
    this.name = name;
  }

  /**
   * Find a model by ID
   * @param id The ID to find
   * @param options Adapter options
   * @returns The found model or null
   */
  async findById(id: string | number, options: AdapterOptions = {}): Promise<T | null> {
    const childLogger = logger.child({ method: 'findById', id, model: this.name });
    
    try {
      const result = await this.withTimeout(
        () => this.model.findByPk(id, {
          transaction: options.transaction,
          include: options.include
        }),
        options.timeout || this.defaultTimeout
      );
      
      childLogger.info('Found record');
      return result;
    } catch (error) {
      childLogger.error({ error }, 'Failed to find record by ID');
      throw error;
    }
  }

  /**
   * Find all models matching the query
   * @param query Query parameters
   * @param options Adapter options
   * @returns Array of models
   */
  async findAll(query: AdapterQuery = {}, options: AdapterOptions = {}): Promise<T[]> {
    const childLogger = logger.child({ method: 'findAll', model: this.name });
    
    try {
      const whereClause = this.buildWhereClause(query);
      
      const result = await this.withTimeout(
        () => this.model.findAll({
          where: whereClause,
          limit: query.limit,
          offset: query.offset,
          order: query.order,
          include: options.include || query.include,
          transaction: options.transaction
        }),
        options.timeout || this.defaultTimeout
      );
      
      childLogger.info(`Found ${result.length} records`);
      return result;
    } catch (error) {
      childLogger.error({ error }, 'Failed to find records');
      throw error;
    }
  }

  /**
   * Count models matching the query
   * @param query Query parameters
   * @param options Adapter options
   * @returns Count of matching models
   */
  async count(query: AdapterQuery = {}, options: AdapterOptions = {}): Promise<number> {
    const childLogger = logger.child({ method: 'count', model: this.name });
    
    try {
      const whereClause = this.buildWhereClause(query);
      
      const result = await this.withTimeout(
        () => this.model.count({
          where: whereClause,
          transaction: options.transaction
        }),
        options.timeout || this.defaultTimeout
      );
      
      childLogger.info(`Counted ${result} records`);
      return result;
    } catch (error) {
      childLogger.error({ error }, 'Failed to count records');
      throw error;
    }
  }

  /**
   * Create a new model
   * @param data The data to create with
   * @param options Adapter options
   * @returns The created model
   */
  async create(data: any, options: AdapterOptions = {}): Promise<T> {
    const childLogger = logger.child({ method: 'create', model: this.name });
    
    try {
      // Add tenant ID if provided
      if (options.tenantId && !data.tenantId) {
        data.tenantId = options.tenantId;
      }
      
      const result = await this.withTimeout(
        () => this.model.create(data, {
          transaction: options.transaction
        }),
        options.timeout || this.defaultTimeout
      );
      
      childLogger.info({ id: result.get('id') }, 'Created record');
      return result;
    } catch (error) {
      childLogger.error({ error }, 'Failed to create record');
      throw error;
    }
  }

  /**
   * Update an existing model
   * @param id The ID to update
   * @param data The data to update with
   * @param options Adapter options
   * @returns The updated model or null
   */
  async update(id: string | number, data: any, options: AdapterOptions = {}): Promise<T | null> {
    const childLogger = logger.child({ method: 'update', id, model: this.name });
    
    try {
      // Find the model first
      const existingModel = await this.findById(id, {
        transaction: options.transaction,
        timeout: options.timeout
      });
      
      if (!existingModel) {
        childLogger.warn('Record not found for update');
        return null;
      }
      
      // Update the model
      await this.withTimeout(
        () => existingModel.update(data, {
          transaction: options.transaction
        }),
        options.timeout || this.defaultTimeout
      );
      
      childLogger.info('Updated record');
      return existingModel;
    } catch (error) {
      childLogger.error({ error }, 'Failed to update record');
      throw error;
    }
  }

  /**
   * Delete a model
   * @param id The ID to delete
   * @param options Adapter options
   * @returns Whether the deletion was successful
   */
  async delete(id: string | number, options: AdapterOptions = {}): Promise<boolean> {
    const childLogger = logger.child({ method: 'delete', id, model: this.name });
    
    try {
      const result = await this.withTimeout(
        () => this.model.destroy({
          where: { id },
          transaction: options.transaction
        }),
        options.timeout || this.defaultTimeout
      );
      
      const success = result > 0;
      childLogger.info({ success }, 'Deleted record');
      return success;
    } catch (error) {
      childLogger.error({ error }, 'Failed to delete record');
      throw error;
    }
  }

  /**
   * Execute a callback within a transaction
   * @param callback The callback to execute
   * @returns The result of the callback
   */
  async transaction<R>(callback: (transaction: Transaction) => Promise<R>): Promise<R> {
    const childLogger = logger.child({ method: 'transaction', model: this.name });
    
    try {
      const result = await this.model.sequelize!.transaction(callback);
      childLogger.info('Transaction completed successfully');
      return result;
    } catch (error) {
      childLogger.error({ error }, 'Transaction failed');
      throw error;
    }
  }

  /**
   * Execute a function with a timeout
   * @param fn The function to execute
   * @param timeout The timeout in milliseconds
   * @returns The result of the function
   */
  protected async withTimeout<R>(fn: () => Promise<R>, timeout: number): Promise<R> {
    // Create a promise that rejects after the timeout
    const timeoutPromise = new Promise<R>((_, reject) => {
      setTimeout(() => {
        reject(new Error(`Operation timed out after ${timeout}ms`));
      }, timeout);
    });
    
    // Race the function against the timeout
    return Promise.race([fn(), timeoutPromise]);
  }

  /**
   * Build a where clause from a query
   * @param query The query object
   * @returns The where clause
   */
  protected buildWhereClause(query: AdapterQuery): WhereOptions {
    const whereClause: WhereOptions = { ...query.where } || {};
    
    // Add text search if specified
    if (query.searchText && this.searchableFields.length > 0 && query.searchFields) {
      const searchConditions = query.searchFields.map(field => ({
        [field]: { [Op.iLike]: `%${query.searchText}%` }
      }));
      
      whereClause[Op.or] = searchConditions;
    }
    
    // Add date range if specified
    if (query.dateRange) {
      whereClause[query.dateRange.field] = {
        [Op.between]: [query.dateRange.start, query.dateRange.end]
      };
    }
    
    return whereClause;
  }
}
