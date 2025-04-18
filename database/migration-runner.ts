import fs from 'fs';
import path from 'path';
import { DatabaseService } from '@/services/database-service';

/**
 * Migration Runner for FARMANESIA-EVO
 * 
 * Handles database migrations in a consistent and reliable way
 * with proper versioning and error handling.
 */

export interface MigrationConfig {
  migrationDir: string;
  databaseConfig: {
    url: string;
    key: string;
    schema?: string;
  };
}

export async function runMigrations(config: MigrationConfig): Promise<void> {
  console.log('Starting database migrations...');
  
  try {
    // Initialize database connection
    const dbService = DatabaseService.getInstance();
    await dbService.initialize({
      url: config.databaseConfig.url,
      key: config.databaseConfig.key,
      schema: config.databaseConfig.schema || 'public',
      timeoutSeconds: 60,
    });
    
    // Get migration files from directory
    const migrationFiles = getMigrationFilesInOrder(config.migrationDir);
    
    // Check which migrations have been applied
    const appliedMigrations = await getAppliedMigrations(dbService);
    
    // Apply pending migrations
    for (const migrationFile of migrationFiles) {
      const migrationName = path.basename(migrationFile, '.sql');
      
      if (!appliedMigrations.includes(migrationName)) {
        console.log(`Applying migration: ${migrationName}...`);
        
        // Read migration SQL
        const migrationSQL = fs.readFileSync(migrationFile, 'utf8');
        
        // Execute migration
        await executeMigration(dbService, migrationSQL, migrationName);
        
        console.log(`Migration ${migrationName} applied successfully.`);
      } else {
        console.log(`Migration ${migrationName} already applied, skipping.`);
      }
    }
    
    console.log('All migrations completed successfully.');
  } catch (error) {
    console.error('Migration error:', error);
    throw new Error(`Failed to run migrations: ${error.message}`);
  }
}

/**
 * Get migration files in correct order
 */
function getMigrationFilesInOrder(migrationDir: string): string[] {
  const files = fs.readdirSync(migrationDir)
    .filter(file => file.endsWith('.sql'))
    .map(file => path.join(migrationDir, file))
    .sort(); // Ensures migrations run in correct order (001_, 002_, etc.)
  
  return files;
}

/**
 * Get list of already applied migrations
 */
async function getAppliedMigrations(dbService: DatabaseService): Promise<string[]> {
  try {
    // Create migrations table if it doesn't exist
    await dbService.executeRawQuery(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
      );
    `);
    
    // Get applied migrations
    const migrations = await dbService.query<{ name: string }>(
      'migrations',
      query => query.select('name'),
      { bypassTenantFilter: true }
    );
    
    return migrations.map(m => m.name);
  } catch (error) {
    console.error('Error getting applied migrations:', error);
    return [];
  }
}

/**
 * Execute a migration and record it
 */
async function executeMigration(
  dbService: DatabaseService,
  migrationSQL: string,
  migrationName: string
): Promise<void> {
  try {
    // Execute the migration SQL
    await dbService.executeRawQuery(migrationSQL);
    
    // Record the migration
    await dbService.insert(
      'migrations',
      { name: migrationName },
      { bypassTenantFilter: true }
    );
  } catch (error) {
    console.error(`Error executing migration ${migrationName}:`, error);
    throw error;
  }
}
