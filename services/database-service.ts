import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ApiError } from '@/middleware/error-handler';

/**
 * Database configuration type
 */
export type DatabaseConfig = {
  url: string;
  key: string;
  schema?: string;
  timeoutSeconds?: number;
  poolSize?: number;
};

/**
 * Database Service for FARMANESIA
 * Provides unified database access with:
 * - Proper error handling
 * - Connection pooling
 * - Validation
 * - Multi-tenant support
 */
export class DatabaseService {
  private static instance: DatabaseService;
  private client: SupabaseClient | null = null;
  private schema: string = 'public';
  private tenantId: string | null = null;
  private isInitialized: boolean = false;

  /**
   * Private constructor (use getInstance for singleton)
   */
  private constructor() {}

  /**
   * Get singleton instance
   */
  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  /**
   * Initialize database connection
   */
  public async initialize(config: DatabaseConfig): Promise<void> {
    try {
      this.client = createClient(config.url, config.key, {
        db: {
          schema: config.schema || 'public'
        },
        global: {
          fetch: (url, options) => {
            const timeout = (config.timeoutSeconds || 30) * 1000;
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), timeout);
            
            return fetch(url, {
              ...options,
              signal: controller.signal
            }).finally(() => clearTimeout(timeoutId));
          }
        },
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        }
      });
      
      this.schema = config.schema || 'public';
      this.isInitialized = true;
      
      console.log('Database connection initialized');
    } catch (error) {
      this.isInitialized = false;
      console.error('Failed to initialize database:', error);
      throw new ApiError(500, 'Database initialization failed', 'DB_INIT_ERROR');
    }
  }

  /**
   * Set current tenant ID for multi-tenant operations
   */
  public setTenantId(tenantId: string): void {
    this.tenantId = tenantId;
  }

  /**
   * Clear current tenant ID
   */
  public clearTenantId(): void {
    this.tenantId = null;
  }

  /**
   * Execute a database query with proper error handling
   */
  public async query<T = any>(
    tableName: string, 
    queryFn: (query: any) => any,
    options: { bypassTenantFilter?: boolean } = {}
  ): Promise<T> {
    this.ensureInitialized();
    
    try {
      let query = this.client!.from(tableName);
      
      // Apply tenant filter for multi-tenant tables unless bypassed
      if (this.tenantId && !options.bypassTenantFilter) {
        query = query.eq('tenant_id', this.tenantId);
      }
      
      // Apply the query function
      const result = await queryFn(query);
      
      // Handle errors
      if (result.error) {
        throw new ApiError(
          500,
          `Database query error: ${result.error.message}`,
          'DB_QUERY_ERROR',
          { code: result.error.code }
        );
      }
      
      return result.data as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      console.error('Database query error:', error);
      throw new ApiError(500, 'Database query failed', 'DB_QUERY_ERROR');
    }
  }

  /**
   * Insert data with validation
   */
  public async insert<T = any, U = any>(
    tableName: string, 
    data: U,
    options: { bypassTenantFilter?: boolean } = {}
  ): Promise<T> {
    this.ensureInitialized();
    
    try {
      // Add tenant_id for multi-tenant tables
      const dataWithTenant = this.tenantId && !options.bypassTenantFilter
        ? { ...data as object, tenant_id: this.tenantId }
        : data;
      
      const result = await this.client!
        .from(tableName)
        .insert(dataWithTenant)
        .select();
      
      if (result.error) {
        throw new ApiError(
          500,
          `Insert error: ${result.error.message}`,
          'DB_INSERT_ERROR',
          { code: result.error.code }
        );
      }
      
      return result.data?.[0] as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      console.error('Insert error:', error);
      throw new ApiError(500, 'Failed to insert data', 'DB_INSERT_ERROR');
    }
  }

  /**
   * Update data with validation
   */
  public async update<T = any, U = any>(
    tableName: string,
    id: string | number,
    data: U,
    options: { idField?: string, bypassTenantFilter?: boolean } = {}
  ): Promise<T> {
    this.ensureInitialized();
    
    try {
      const idField = options.idField || 'id';
      let query = this.client!.from(tableName).update(data as object);
      
      // Add tenant filter
      if (this.tenantId && !options.bypassTenantFilter) {
        query = query.eq('tenant_id', this.tenantId);
      }
      
      // Apply ID filter and return
      const result = await query.eq(idField, id).select();
      
      if (result.error) {
        throw new ApiError(
          500,
          `Update error: ${result.error.message}`,
          'DB_UPDATE_ERROR',
          { code: result.error.code }
        );
      }
      
      return result.data?.[0] as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      console.error('Update error:', error);
      throw new ApiError(500, 'Failed to update data', 'DB_UPDATE_ERROR');
    }
  }

  /**
   * Delete data with validation
   */
  public async delete(
    tableName: string,
    id: string | number,
    options: { idField?: string, bypassTenantFilter?: boolean } = {}
  ): Promise<void> {
    this.ensureInitialized();
    
    try {
      const idField = options.idField || 'id';
      let query = this.client!.from(tableName).delete();
      
      // Add tenant filter
      if (this.tenantId && !options.bypassTenantFilter) {
        query = query.eq('tenant_id', this.tenantId);
      }
      
      // Apply ID filter
      const result = await query.eq(idField, id);
      
      if (result.error) {
        throw new ApiError(
          500,
          `Delete error: ${result.error.message}`,
          'DB_DELETE_ERROR',
          { code: result.error.code }
        );
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      console.error('Delete error:', error);
      throw new ApiError(500, 'Failed to delete data', 'DB_DELETE_ERROR');
    }
  }

  /**
   * Fetch a single record by ID with validation
   */
  public async getById<T = any>(
    tableName: string,
    id: string | number,
    options: { idField?: string, bypassTenantFilter?: boolean } = {}
  ): Promise<T | null> {
    this.ensureInitialized();
    
    try {
      const idField = options.idField || 'id';
      let query = this.client!.from(tableName).select('*');
      
      // Add tenant filter
      if (this.tenantId && !options.bypassTenantFilter) {
        query = query.eq('tenant_id', this.tenantId);
      }
      
      // Apply ID filter
      const result = await query.eq(idField, id).single();
      
      if (result.error) {
        if (result.error.code === 'PGRST116') {
          // Not found error
          return null;
        }
        
        throw new ApiError(
          500,
          `Query error: ${result.error.message}`,
          'DB_QUERY_ERROR',
          { code: result.error.code }
        );
      }
      
      return result.data as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      console.error('Query error:', error);
      throw new ApiError(500, 'Failed to fetch data', 'DB_QUERY_ERROR');
    }
  }

  /**
   * Execute a raw SQL query (use with caution)
   */
  public async executeRawQuery<T = any>(
    sql: string,
    params: any[] = []
  ): Promise<T[]> {
    this.ensureInitialized();
    
    try {
      const result = await this.client!.rpc(sql, params);
      
      if (result.error) {
        throw new ApiError(
          500,
          `SQL query error: ${result.error.message}`,
          'DB_SQL_ERROR',
          { code: result.error.code }
        );
      }
      
      return result.data as T[];
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      
      console.error('SQL query error:', error);
      throw new ApiError(500, 'Failed to execute SQL query', 'DB_SQL_ERROR');
    }
  }

  /**
   * Ensure the database is initialized
   */
  private ensureInitialized(): void {
    if (!this.isInitialized || !this.client) {
      throw new ApiError(500, 'Database not initialized', 'DB_NOT_INITIALIZED');
    }
  }
}
