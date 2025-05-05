require('dotenv').config();
const { Sequelize } = require('sequelize');
const { PrismaClient } = require('@prisma/client');

// Sequelize connections for different services
const databaseConnections = {
  // PostgreSQL connections
  finance: new Sequelize(
    process.env.FINANCE_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00',
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    }
  ),

  inventory: new Sequelize(
    process.env.INVENTORY_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  purchasing: new Sequelize(
    process.env.PURCHASING_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  dashboard: new Sequelize(
    process.env.DASHBOARD_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  customers: new Sequelize(
    process.env.CUSTOMERS_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  schedules: new Sequelize(
    process.env.SCHEDULES_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  pos: new Sequelize(
    process.env.POS_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  notifications: new Sequelize(
    process.env.NOTIFICATIONS_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  settings: new Sequelize(
    process.env.SETTINGS_DB_URL || 'postgresql://beever@localhost:5432/farmaxdb',
    {
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  // MySQL connections
  approvals: new Sequelize(
    process.env.APPROVALS_DB_URL || 'mysql://user:password@localhost:3306/farmanesia_approvals',
    {
      dialect: 'mysql',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  ),

  billing: new Sequelize(
    process.env.BILLING_DB_URL || 'mysql://user:password@localhost:3306/farmanesia_billing',
    {
      dialect: 'mysql',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      dialectOptions: {
        dateStrings: true,
        typeCast: true
      },
      timezone: '+07:00'
    }
  )
};

// Prisma client for services that use Prisma
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error']
});

// Test connections on startup
async function testConnections() {
  console.log('Testing database connections...');
  
  // Test Sequelize connections
  for (const [service, connection] of Object.entries(databaseConnections)) {
    try {
      await connection.authenticate();
      console.log(`✓ Connection to ${service} database established successfully.`);
    } catch (error) {
      console.error(`✗ Unable to connect to ${service} database:`, error);
    }
  }
  
  // Test Prisma connection
  try {
    await prisma.$connect();
    console.log('✓ Prisma connection established successfully.');
  } catch (error) {
    console.error('✗ Unable to connect with Prisma:', error);
  }
}

// Helper function to get a specific database connection
function getConnection(service) {
  if (!databaseConnections[service]) {
    throw new Error(`Database connection for "${service}" service not found`);
  }
  return databaseConnections[service];
}

module.exports = {
  connections: databaseConnections,
  prisma,
  getConnection,
  testConnections
};
