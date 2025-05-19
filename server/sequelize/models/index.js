const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config/config.js')[env];
const db = {};

let sequelize;
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, config);
}

// Mencoba koneksi database dan log status
sequelize.authenticate()
  .then(() => console.log('Sequelize connection established successfully.'))
  .catch(err => console.error('Unable to connect to the database:', err));

// Load models in specific order to handle dependencies
const modelFiles = [
  // Core models first
  'user.js',
  'branch.js',
  // Other models
  'shift.js',
  'shift-change.js',
  // Add other models here
];

// Load models in order
modelFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    try {
      const model = require(filePath)(sequelize, Sequelize.DataTypes);
      const modelName = model.name || file.split('.')[0];
      
      // Log model yang berhasil dimuat
      console.log(`Loading model: ${modelName} from ${file}`);
      
      // Simpan model di db object
      db[modelName] = model;
      
      // Juga simpan dengan key lowercase untuk kompatibilitas
      const lowercaseModelName = modelName.toLowerCase();
      if (!db[lowercaseModelName]) {
        db[lowercaseModelName] = model;
      }
    } catch (error) {
      console.error(`Error loading model ${file}:`, error);
    }
  }
});

// Load remaining models dynamically (for backward compatibility)
fs.readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      (file.endsWith('.js') || file.endsWith('.ts')) &&
      !file.endsWith('.test.js') &&
      !file.endsWith('.test.ts') &&
      !modelFiles.includes(file) // Skip already loaded models
    );
  })
  .forEach(file => {
    try {
      const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
      const modelName = model.name || file.split('.')[0];
      
      // Skip if already loaded
      if (db[modelName]) return;
      
      console.log(`Loading additional model: ${modelName} from ${file}`);
      
      db[modelName] = model;
      
      const lowercaseModelName = modelName.toLowerCase();
      if (!db[lowercaseModelName]) {
        db[lowercaseModelName] = model;
      }
      
      // Jika file menggunakan kebab-case, simpan juga dengan kebab-case
      const kebabCaseName = file.split('.')[0];
      if (kebabCaseName !== modelName && !db[kebabCaseName]) {
        db[kebabCaseName] = model;
      }
    } catch (err) {
      console.error(`Error loading model from ${file}:`, err);
    }
  });

// Log model apa saja yang telah dimuat
console.log('Loaded models:', Object.keys(db));

// Set up associations between models
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
