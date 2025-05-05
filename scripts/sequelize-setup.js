#!/usr/bin/env node
/**
 * Script untuk mengatur dan memverifikasi konfigurasi Sequelize
 * Membantu transisi dari Prisma ke Sequelize
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const colors = require('colors');

// Konfigurasi warna
colors.setTheme({
  info: 'cyan',
  success: 'green',
  warning: 'yellow',
  error: 'red'
});

// Fungsi utama
async function main() {
  console.log('='.repeat(60).info);
  console.log(' FARMANESIA-EVO Sequelize Setup'.bold);
  console.log('='.repeat(60).info);
  
  // 1. Verifikasi dependensi
  console.log('\n[1] Verifikasi dependensi...'.info);
  verifyDependencies();
  
  // 2. Verifikasi konfigurasi
  console.log('\n[2] Verifikasi konfigurasi Sequelize...'.info);
  verifyConfiguration();
  
  // 3. Menjalankan migrasi
  console.log('\n[3] Menjalankan migrasi...'.info);
  runMigrations();
  
  // 4. Mengisi data awal
  console.log('\n[4] Mengisi data awal...'.info);
  seedData();
  
  // 5. Memvalidasi instalasi
  console.log('\n[5] Memvalidasi instalasi...'.info);
  validateInstallation();
  
  console.log('\n='.repeat(60).info);
  console.log(' Sequelize Setup Selesai'.bold.success);
  console.log('='.repeat(60).info);
  console.log('\nAnda dapat menjalankan aplikasi dengan:'.info);
  console.log('  npm run dev'.yellow);
}

// Verifikasi dependensi yang diperlukan
function verifyDependencies() {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  
  const requiredDeps = ['sequelize', 'pg', 'pg-hstore'];
  const requiredDevDeps = ['sequelize-cli'];
  
  let allDepsPresent = true;
  
  requiredDeps.forEach(dep => {
    if (!packageJson.dependencies[dep]) {
      console.log(`  [ERROR] Dependency ${dep} tidak ditemukan!`.error);
      allDepsPresent = false;
    } else {
      console.log(`  [OK] Dependency ${dep} ditemukan: ${packageJson.dependencies[dep]}`.success);
    }
  });
  
  requiredDevDeps.forEach(dep => {
    if (!packageJson.devDependencies[dep]) {
      console.log(`  [ERROR] DevDependency ${dep} tidak ditemukan!`.error);
      allDepsPresent = false;
    } else {
      console.log(`  [OK] DevDependency ${dep} ditemukan: ${packageJson.devDependencies[dep]}`.success);
    }
  });
  
  if (!allDepsPresent) {
    console.log('\n  Jalankan perintah berikut untuk menginstall dependensi yang dibutuhkan:'.warning);
    console.log('  npm install sequelize pg pg-hstore'.yellow);
    console.log('  npm install --save-dev sequelize-cli'.yellow);
    process.exit(1);
  }
}

// Verifikasi konfigurasi Sequelize
function verifyConfiguration() {
  // Verifikasi .sequelizerc
  if (!fs.existsSync('.sequelizerc')) {
    console.log('  [ERROR] File .sequelizerc tidak ditemukan!'.error);
    process.exit(1);
  } else {
    console.log('  [OK] File .sequelizerc ditemukan'.success);
  }
  
  // Verifikasi config/database.js
  if (!fs.existsSync('config/database.js')) {
    console.log('  [ERROR] File config/database.js tidak ditemukan!'.error);
    process.exit(1);
  } else {
    console.log('  [OK] File config/database.js ditemukan'.success);
  }
  
  // Verifikasi models/index.js
  if (!fs.existsSync('models/index.js')) {
    console.log('  [ERROR] File models/index.js tidak ditemukan!'.error);
    process.exit(1);
  } else {
    console.log('  [OK] File models/index.js ditemukan'.success);
  }
  
  // Verifikasi model-model penting
  const requiredModels = [
    'Partner.js',
    'Subscription.js',
    'Module.js',
    'EnabledModule.js',
    'Cluster.js',
    'DeployedService.js',
    'CustomizationOption.js',
    'OptionValue.js',
    'PartnerCustomization.js'
  ];
  
  let allModelsPresent = true;
  requiredModels.forEach(model => {
    if (!fs.existsSync(`models/${model}`)) {
      console.log(`  [WARNING] Model ${model} tidak ditemukan!`.warning);
      allModelsPresent = false;
    } else {
      console.log(`  [OK] Model ${model} ditemukan`.success);
    }
  });
  
  if (!allModelsPresent) {
    console.log('  [WARNING] Beberapa model tidak ditemukan. Aplikasi mungkin tidak akan berfungsi dengan benar.'.warning);
  }
}

// Jalankan migrasi database
function runMigrations() {
  try {
    console.log('  Membuat database jika belum ada...'.info);
    execCommand('npm run db:create');
    
    console.log('  Menjalankan migrasi...'.info);
    execCommand('npm run db:migrate');
    
    console.log('  [OK] Migrasi database berhasil'.success);
  } catch (error) {
    console.log(`  [ERROR] Gagal menjalankan migrasi: ${error.message}`.error);
    process.exit(1);
  }
}

// Isi data awal
function seedData() {
  try {
    console.log('  Mengisi data awal...'.info);
    execCommand('npm run db:seed');
    
    console.log('  [OK] Data awal berhasil diisi'.success);
  } catch (error) {
    console.log(`  [ERROR] Gagal mengisi data awal: ${error.message}`.error);
    console.log('  Melanjutkan setup...'.warning);
  }
}

// Validasi instalasi
function validateInstallation() {
  // Cek prisma vs sequelize usage
  const projectPath = process.cwd();
  let prismaCount = 0;
  let sequelizeCount = 0;
  
  // Recursive function to count imports
  function scanDirectory(dir) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
      const filePath = path.join(dir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isDirectory() && !filePath.includes('node_modules') && !filePath.includes('.git')) {
        scanDirectory(filePath);
      } else if (stats.isFile() && (filePath.endsWith('.js') || filePath.endsWith('.ts') || filePath.endsWith('.tsx'))) {
        try {
          const content = fs.readFileSync(filePath, 'utf8');
          
          // Count Prisma imports
          if (content.includes('import { PrismaClient }') || content.includes("from '@prisma/client'")) {
            prismaCount++;
          }
          
          // Count Sequelize imports
          if (content.includes('import { Sequelize }') || content.includes('import db from') || content.includes('require(\'sequelize\')')) {
            sequelizeCount++;
          }
        } catch (error) {
          // Skip file if we can't read it
        }
      }
    });
  }
  
  console.log('  Menganalisis penggunaan ORM dalam project...'.info);
  scanDirectory(projectPath);
  
  console.log(`  Ditemukan ${prismaCount} file yang masih menggunakan Prisma`.info);
  console.log(`  Ditemukan ${sequelizeCount} file yang sudah menggunakan Sequelize`.info);
  
  if (prismaCount > 0) {
    console.log('  [WARNING] Masih ada file yang menggunakan Prisma. Perlu migrasi lengkap.'.warning);
  } else {
    console.log('  [OK] Tidak ada file yang menggunakan Prisma lagi'.success);
  }
  
  if (sequelizeCount === 0) {
    console.log('  [ERROR] Tidak ada file yang menggunakan Sequelize. Migrasi mungkin belum dimulai.'.error);
  } else {
    console.log('  [OK] Beberapa file sudah menggunakan Sequelize'.success);
  }
}

// Fungsi bantuan untuk menjalankan command
function execCommand(command) {
  try {
    execSync(command, { stdio: 'inherit' });
    return true;
  } catch (error) {
    throw error;
  }
}

// Jalankan fungsi utama
main().catch(error => {
  console.error(`[ERROR] ${error.message}`.error);
  process.exit(1);
});
