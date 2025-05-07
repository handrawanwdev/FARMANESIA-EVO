const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');
const logger = require('../monitoring/logger');

// Initialize Sequelize with database connection
const sequelize = new Sequelize(
  process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/farmanesia',
  {
    dialect: 'postgres',
    logging: (msg) => logger.debug(msg),
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

// Load models dynamically
const models = {};

// This function will read all model files from the models directory 
// and initialize them with Sequelize
const initModels = () => {
  const modelFiles = fs
    .readdirSync(path.join(__dirname, 'models'))
    .filter(file => 
      file.indexOf('.') !== 0 && 
      file !== 'index.js' && 
      file.slice(-3) === '.js'
    );

  for (const file of modelFiles) {
    const model = require(path.join(__dirname, 'models', file))(sequelize, Sequelize.DataTypes);
    models[model.name] = model;
  }

  // Set up associations between models
  Object.keys(models).forEach(modelName => {
    if (models[modelName].associate) {
      models[modelName].associate(models);
    }
  });
};

// Initialize models if they exist, otherwise log a warning
try {
  initModels();
  logger.info('Sequelize models initialized');
} catch (error) {
  logger.warn('Failed to initialize Sequelize models, some functionality may be limited', { error });
}

// Test database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Database connection has been established successfully.');
  } catch (error) {
    logger.error('Unable to connect to the database:', { error });
  }
};

// Run the connection test but don't wait for it
testConnection();

module.exports = { sequelize, models };
