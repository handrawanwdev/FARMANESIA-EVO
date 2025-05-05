require('dotenv').config();
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Run Sequelize migrations for a specific service or all services
 * @param {string} serviceDir - The service directory name (optional, if not provided will run for all services)
 */
function runSequelizeMigrations(serviceDir) {
  const servicesPath = path.join(__dirname, '../../services');
  
  // Get all service directories if specific service not provided
  const servicesToMigrate = serviceDir 
    ? [serviceDir] 
    : fs.readdirSync(servicesPath).filter(dir => {
        const migrationsPath = path.join(servicesPath, dir, 'migrations');
        return fs.existsSync(migrationsPath);
      });
  
  // Run migrations for each service
  for (const service of servicesToMigrate) {
    const migrationsPath = path.join(servicesPath, service, 'migrations');
    
    if (!fs.existsSync(migrationsPath)) {
      console.warn(`Skipping migrations for ${service}: no migrations directory found`);
      continue;
    }
    
    try {
      console.log(`Running migrations for ${service}...`);
      
      // Create .sequelizerc file if it doesn't exist
      const sequelizeRcPath = path.join(servicesPath, service, '.sequelizerc');
      if (!fs.existsSync(sequelizeRcPath)) {
        fs.writeFileSync(sequelizeRcPath, `
const path = require('path');

module.exports = {
  'config': path.resolve('config', 'config.js'),
  'models-path': path.resolve('models'),
  'seeders-path': path.resolve('seeders'),
  'migrations-path': path.resolve('migrations')
}
        `);
      }
      
      // Run migrations
      execSync(`cd ${path.join(servicesPath, service)} && npx sequelize-cli db:migrate`, {
        stdio: 'inherit'
      });
      
      console.log(`Migrations for ${service} completed successfully!`);
    } catch (error) {
      console.error(`Migration failed for ${service}:`, error.message);
      process.exit(1);
    }
  }
}

// If this script is run directly
if (require.main === module) {
  const serviceArg = process.argv[2];
  runSequelizeMigrations(serviceArg);
}

module.exports = runSequelizeMigrations;
