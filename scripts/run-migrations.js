#!/usr/bin/env node
/**
 * Script to run database migrations and seed initial data
 * for finance and integration modules
 */

const { exec } = require('child_process');
const path = require('path');

// Path to server directory
const serverDir = path.join(__dirname, '../server');

// Run command with promise
const runCommand = (command, cwd) => {
  return new Promise((resolve, reject) => {
    console.log(`Running: ${command}`);
    
    exec(command, { cwd }, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error: ${error.message}`);
        return reject(error);
      }
      
      if (stderr) {
        console.error(`stderr: ${stderr}`);
      }
      
      console.log(stdout);
      resolve(stdout);
    });
  });
};

// Main function
const main = async () => {
  try {
    // Step 1: Run the migrations
    console.log('\n🚀 Running database migrations...');
    await runCommand('npx prisma migrate dev --name "add_finance_and_integration_modules"', serverDir);
    
    // Step 2: Generate Prisma client
    console.log('\n🔧 Generating Prisma client...');
    await runCommand('npx prisma generate', serverDir);
    
    // Step 3: Seed initial data
    console.log('\n🌱 Seeding initial data...');
    await runCommand('node ./prisma/seed-finance.js', serverDir);
    
    console.log('\n✅ Database setup completed successfully!');
  } catch (error) {
    console.error('\n❌ Database setup failed:', error);
    process.exit(1);
  }
};

// Run the script
main();
