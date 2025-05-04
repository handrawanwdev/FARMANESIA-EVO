/**
 * Script untuk pengujian konsistensi data antara Prisma dan Sequelize
 * 
 * Menjalankan request paralel ke endpoint Prisma dan Sequelize
 * dan membandingkan hasilnya untuk memastikan konsistensi
 */

const axios = require('axios');
const chalk = require('chalk');
const dotenv = require('dotenv');

dotenv.config();

// Set base URL untuk API
const API_BASE_URL = 'http://localhost:7072/api';

// Endpoint untuk pengujian
const TEST_ENDPOINTS = [
  // Finance endpoints
  { name: 'Finance Summary (Prisma)', url: '/finance/summary-real' },
  { name: 'Finance Summary (Sequelize)', url: '/finance/summary-real-sequelize' },
  { name: 'Finance Expenses (Prisma)', url: '/finance/expenses' },
  { name: 'Finance Expenses (Sequelize Bridge)', url: '/finance/expenses-bridge' },
  
  // Inventory endpoints
  { name: 'Inventory Products (Prisma)', url: '/inventory/products' },
  { name: 'Inventory Products (Sequelize)', url: '/inventory/sequelize-adapter' },
  { name: 'Inventory Opname (Prisma)', url: '/inventory/stockopname' },
  { name: 'Inventory Opname (Sequelize)', url: '/inventory/stockopname/sequelize-adapter' },
  
  // POS endpoints
  { name: 'POS Transactions (Prisma)', url: '/pos/transactions' },
  { name: 'POS Transactions (Sequelize)', url: '/pos/transactions/sequelize-adapter' },
  { name: 'POS Analytics (Prisma)', url: '/pos/analytics' },
  { name: 'POS Analytics (Sequelize Bridge)', url: '/pos/analytics/bridge' }
];

// Fungsi untuk memeriksa struktur data dari response
function compareResponseStructures(prismaData, sequelizeData, path = '') {
  let differences = [];
  
  // Jika tipe data berbeda
  if (typeof prismaData !== typeof sequelizeData) {
    differences.push(`${path}: Type mismatch - Prisma (${typeof prismaData}) vs Sequelize (${typeof sequelizeData})`);
    return differences;
  }
  
  // Untuk array, periksa panjang dan beberapa sampel item
  if (Array.isArray(prismaData)) {
    if (prismaData.length !== sequelizeData.length) {
      differences.push(`${path}: Array length mismatch - Prisma (${prismaData.length}) vs Sequelize (${sequelizeData.length})`);
    }
    
    // Periksa beberapa sampel item
    const sampleSize = Math.min(3, prismaData.length);
    for (let i = 0; i < sampleSize; i++) {
      if (i < prismaData.length && i < sequelizeData.length) {
        const itemDiffs = compareResponseStructures(prismaData[i], sequelizeData[i], `${path}[${i}]`);
        differences = [...differences, ...itemDiffs];
      }
    }
  } 
  // Untuk objek, bandingkan properti
  else if (typeof prismaData === 'object' && prismaData !== null) {
    // Kumpulkan semua key unik
    const allKeys = [...new Set([
      ...Object.keys(prismaData),
      ...Object.keys(sequelizeData)
    ])];
    
    // Bandingkan nilai untuk setiap key
    for (const key of allKeys) {
      // Jika key ada di kedua objek
      if (prismaData.hasOwnProperty(key) && sequelizeData.hasOwnProperty(key)) {
        const keyDiffs = compareResponseStructures(
          prismaData[key],
          sequelizeData[key],
          path ? `${path}.${key}` : key
        );
        differences = [...differences, ...keyDiffs];
      }
      // Jika key hanya ada di satu objek
      else {
        const missingIn = prismaData.hasOwnProperty(key) ? 'Sequelize' : 'Prisma';
        differences.push(`${path ? `${path}.${key}` : key}: Missing in ${missingIn}`);
      }
    }
  }
  
  return differences;
}

// Fungsi untuk menjalankan tes pada sepasang endpoint
async function testEndpointPair(prismaEndpoint, sequelizeEndpoint) {
  try {
    console.log(chalk.blue(`Menguji: ${prismaEndpoint.name} vs ${sequelizeEndpoint.name}`));
    
    // Jalankan request secara paralel
    const [prismaResponse, sequelizeResponse] = await Promise.all([
      axios.get(`${API_BASE_URL}${prismaEndpoint.url}`),
      axios.get(`${API_BASE_URL}${sequelizeEndpoint.url}`)
    ]);
    
    // Bandingkan struktur response
    const differences = compareResponseStructures(
      prismaResponse.data,
      sequelizeResponse.data
    );
    
    if (differences.length === 0) {
      console.log(chalk.green('✓ Struktur data konsisten'));
      return { success: true, endpoint: prismaEndpoint.name };
    } else {
      console.log(chalk.red(`✗ Ditemukan ${differences.length} perbedaan:`));
      differences.forEach(diff => console.log(chalk.yellow(`  - ${diff}`)));
      return { success: false, endpoint: prismaEndpoint.name, differences };
    }
  } catch (error) {
    console.log(chalk.red(`✗ Error saat pengujian: ${error.message}`));
    return { 
      success: false, 
      endpoint: prismaEndpoint.name, 
      error: error.message 
    };
  }
}

// Fungsi utama untuk menjalankan semua pengujian
async function runAllTests() {
  console.log(chalk.bold('🧪 Memulai pengujian migrasi Prisma ke Sequelize'));
  console.log(chalk.grey('================================================'));
  
  const results = {
    passed: [],
    failed: []
  };
  
  // Uji endpoint per pasangan (Prisma vs Sequelize)
  for (let i = 0; i < TEST_ENDPOINTS.length; i += 2) {
    if (i + 1 < TEST_ENDPOINTS.length) {
      const prismaEndpoint = TEST_ENDPOINTS[i];
      const sequelizeEndpoint = TEST_ENDPOINTS[i + 1];
      
      const result = await testEndpointPair(prismaEndpoint, sequelizeEndpoint);
      
      if (result.success) {
        results.passed.push(result.endpoint);
      } else {
        results.failed.push(result);
      }
      
      console.log(chalk.grey('------------------------------------------------'));
    }
  }
  
  // Tampilkan ringkasan hasil pengujian
  console.log(chalk.bold('\n📊 Ringkasan Hasil Pengujian'));
  console.log(chalk.grey('================================================'));
  console.log(chalk.green(`✓ ${results.passed.length} endpoint lulus pengujian`));
  
  if (results.failed.length > 0) {
    console.log(chalk.red(`✗ ${results.failed.length} endpoint gagal pengujian`));
    console.log(chalk.yellow('\nDetail kegagalan:'));
    results.failed.forEach(failure => {
      console.log(chalk.red(`• ${failure.endpoint}:`));
      if (failure.differences) {
        failure.differences.slice(0, 5).forEach(diff => console.log(chalk.yellow(`  - ${diff}`)));
        if (failure.differences.length > 5) {
          console.log(chalk.yellow(`  ... dan ${failure.differences.length - 5} perbedaan lainnya`));
        }
      } else if (failure.error) {
        console.log(chalk.yellow(`  Error: ${failure.error}`));
      }
    });
  }
  
  // Berikan rekomendasi berdasarkan hasil
  console.log(chalk.bold('\n🚀 Rekomendasi'));
  console.log(chalk.grey('================================================'));
  if (results.failed.length === 0) {
    console.log(chalk.green('Semua endpoint telah konsisten! Anda dapat mengaktifkan Sequelize dengan aman.'));
  } else {
    const failRate = (results.failed.length / (results.passed.length + results.failed.length)) * 100;
    if (failRate < 30) {
      console.log(chalk.yellow(`${failRate.toFixed(1)}% endpoint gagal. Perbaiki perbedaan ini sebelum migrasi penuh.`));
    } else {
      console.log(chalk.red(`${failRate.toFixed(1)}% endpoint gagal. Perhatikan perbedaan signifikan!`));
    }
  }
}

// Jalankan pengujian
runAllTests().catch(err => {
  console.error(chalk.red('Error tidak terduga:', err));
  process.exit(1);
});
