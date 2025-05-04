const { Sequelize } = require('sequelize');
const config = require('./config');

// Mendapatkan konfigurasi berdasarkan lingkungan
const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Membuat instans Sequelize
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    dialectOptions: dbConfig.dialectOptions,
    timezone: dbConfig.timezone
  }
);

// Fungsi untuk mengecek koneksi database
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');
    return true;
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    return false;
  }
}

module.exports = {
  sequelize,
  Sequelize,
  testConnection
};
