const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'farmanesia_evo',
  multipleStatements: true // Enable multiple statements for migrations
};

// Path to schema files
const schemasPath = path.join(__dirname, 'schemas');

// Function to read SQL file
const readSqlFile = (filePath) => {
  return fs.readFileSync(filePath, 'utf8');
};

// Function to run migrations
const runMigrations = async () => {
  let connection;
  
  try {
    // Connect to MySQL without specifying database first
    const initialConfig = { ...dbConfig };
    delete initialConfig.database; // Remove database to create connection without selecting a database
    
    // First connect without database to create it if needed
    connection = await mysql.createConnection(initialConfig);
    console.log('Initial database connection established');
    
    // Check if database exists, if not create it
    const [rows] = await connection.query(`SHOW DATABASES LIKE '${dbConfig.database}'`);
    
    if (rows.length === 0) {
      console.log(`Database ${dbConfig.database} does not exist, creating...`);
      await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
    }
    
    // Close initial connection
    await connection.end();
    
    // Reconnect with the database selected
    connection = await mysql.createConnection(dbConfig);
    console.log(`Connected to database ${dbConfig.database}`);
    
    // Get all SQL files in the schemas directory
    const schemaFiles = fs.readdirSync(schemasPath)
      .filter(file => file.endsWith('.sql'))
      .sort(); // Sort to ensure correct order
    
    // Execute all schema files
    console.log('Running migrations...');
    
    for (const file of schemaFiles) {
      console.log(`Running migration: ${file}`);
      const filePath = path.join(schemasPath, file);
      const sql = readSqlFile(filePath);
      
      try {
        await connection.query(sql);
        console.log(`✅ Successfully applied ${file}`);
      } catch (err) {
        console.error(`❌ Error applying ${file}: ${err.message}`);
        throw err; // Re-throw to stop migration process
      }
    }
    
    console.log('All migrations completed successfully');
  } catch (error) {
    console.error('Error running migrations:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('Database connection closed');
    }
  }
};

// Run migrations
runMigrations();
