require('dotenv').config();
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Run Prisma migrations for a specific service or all services
 * @param {string} serviceDir - The service directory name (optional, if not provided will run for all services)
 */
function runPrismaMigrations(serviceDir) {
  const servicesPath = path.join(__dirname, '../../services');
  
  // Get all service directories if specific service not provided
  const servicesToMigrate = serviceDir 
    ? [serviceDir] 
    : fs.readdirSync(servicesPath).filter(dir => {
        const prismaPath = path.join(servicesPath, dir, 'prisma');
        return fs.existsSync(prismaPath);
      });
  
  // Run migrations for each service
  for (const service of servicesToMigrate) {
    const prismaPath = path.join(servicesPath, service, 'prisma');
    
    if (!fs.existsSync(prismaPath)) {
      console.warn(`Skipping Prisma migrations for ${service}: no prisma directory found`);
      continue;
    }
    
    try {
      console.log(`Running Prisma migrations for ${service}...`);
      
      // Set DATABASE_URL environment variable based on service
      let dbUrl;
      switch (service) {
        case 'pos':
          dbUrl = process.env.POS_DB_URL || process.env.DATABASE_URL;
          break;
        case 'approvals':
          dbUrl = process.env.APPROVALS_DB_URL;
          break;
        case 'billing':
          dbUrl = process.env.BILLING_DB_URL;
          break;
        default:
          dbUrl = process.env.DATABASE_URL;
      }
      
      if (!dbUrl) {
        throw new Error(`No DATABASE_URL found for ${service} service`);
      }
      
      // Run migration
      execSync(`cd ${path.join(servicesPath, service)} && DATABASE_URL="${dbUrl}" npx prisma migrate deploy`, {
        stdio: 'inherit'
      });
      
      console.log(`Prisma migrations for ${service} completed successfully!`);
    } catch (error) {
      console.error(`Prisma migration failed for ${service}:`, error.message);
      process.exit(1);
    }
  }
}

// If this script is run directly
if (require.main === module) {
  const serviceArg = process.argv[2];
  runPrismaMigrations(serviceArg);
}

module.exports = runPrismaMigrations;
