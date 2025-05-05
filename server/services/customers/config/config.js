require('dotenv').config({ path: process.env.NODE_ENV === 'production' ? '.env' : '.env.sequelize' });

module.exports = {
  development: {
    username: process.env.DB_USERNAME || 'farmax',
    password: process.env.DB_PASSWORD || 'farmax123',
    database: process.env.DB_NAME || 'farmaxdb',
    host: process.env.DB_HOST || 'postgres-db',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    schema: 'customers',
    logging: console.log,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  test: {
    username: process.env.DB_USERNAME || 'farmax',
    password: process.env.DB_PASSWORD || 'farmax123',
    database: process.env.DB_NAME || 'farmaxdb',
    host: process.env.DB_HOST || 'postgres-db',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    schema: 'customers',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
  production: {
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    schema: 'customers',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: 20,
      min: 5,
      acquire: 60000,
      idle: 30000
    }
  }
};
