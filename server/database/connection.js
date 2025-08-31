const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// PostgreSQL Sequelize connection for main database
const sequelize = new Sequelize(
  process.env.DATABASE_URL || 'postgresql://farmax:farmax123@localhost:5432/farmaxdb',
  {
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'production' ? false : console.log,
    pool: {
      max: 20,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    timezone: '+07:00',
  }
);

// MySQL configuration for legacy services
const mysqlConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USERNAME || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'farmanesia_evo',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+07:00'
};

// Create MySQL connection pool
const mysqlPool = mysql.createPool(mysqlConfig);

// Test PostgreSQL connection
async function testPostgresConnection() {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL connection has been established successfully.');
    return true;
  } catch (error) {
    console.error('Unable to connect to PostgreSQL:', error);
    return false;
  }
}

// Test MySQL connection
async function testMysqlConnection() {
  try {
    const connection = await mysqlPool.getConnection();
    console.log('MySQL connection has been established successfully.');
    connection.release();
    return true;
  } catch (error) {
    console.error('Unable to connect to MySQL:', error);
    return false;
  }
}

// Test all connections
async function testConnections() {
  const postgresOk = await testPostgresConnection();
  const mysqlOk = await testMysqlConnection();
  return { postgres: postgresOk, mysql: mysqlOk };
}

module.exports = {
  sequelize,
  mysqlPool,
  testPostgresConnection,
  testMysqlConnection,
  testConnections
};
