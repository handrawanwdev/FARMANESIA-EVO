// Memuat variabel lingkungan dari file .env root dan .env.sequelize
require('dotenv').config({ path: '../../../.env' });
require('dotenv').config({ path: '../../../.env.sequelize' });

module.exports = {
  development: {
    // Menggunakan kredensial terpisah untuk keamanan dan ketahanan
    username: process.env.DB_USER || 'beever',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'farmaxdb',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: console.log,
    dialectOptions: {
      dateStrings: true,
      typeCast: true
    },
    timezone: '+07:00'
  },
  test: {
    username: process.env.DB_USER || 'beever',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_TEST_NAME || 'farmaxdb_test',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      dateStrings: true,
      typeCast: true
    },
    timezone: '+07:00'
  },
  production: {
    use_env_variable: 'DATABASE_URL',
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      dateStrings: true,
      typeCast: true,
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    timezone: '+07:00'
  }
};
