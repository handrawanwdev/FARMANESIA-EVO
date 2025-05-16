'use strict';

/**
 * Script untuk mengisi data produk ke dalam database
 * Menggunakan Sequelize untuk operasi database
 * Konsisten dengan skema warna merah-oranye (from-red-600 to-orange-500)
 */

const { v4: uuidv4 } = require('uuid');
const db = require('../models');
const { logger } = require('../server/monitoring');

const dbLogger = logger.child({ service: 'product-seeder' });

// Kategori produk
const CATEGORIES = [
  'Analgesik',
  'Antibiotik',
  'Antihistamin',
  'Antiseptik',
  'Vitamin',
  'Suplemen',
  'Antidiabetes',
  'Bahan Baku'
];

// Warna kategori dengan skema merah-oranye
const CATEGORY_COLORS = [
  '#ef4444', // red-500
  '#f97316', // orange-500
  '#f43f5e', // rose-500
  '#f59e0b', // amber-500
  '#ff5722', // deep orange
  '#ff3d00', // deep orange a700
  '#e53935', // red darken-1
  '#ff8a65'  // deep orange lighten-2
];

// Supplier produk
const SUPPLIERS = [
  'PT. Farma Utama',
  'CV. Sehat Sentosa',
  'PT. Medika Jaya',
  'PT. Sarana Husada',
  'CV. Prima Farma'
];

// Lokasi produk
const LOCATIONS = [
  'Rak A',
  'Rak B',
  'Rak C',
  'Rak D',
  'Gudang Utama'
];

// Unit produk
const UNITS = [
  'Tablet',
  'Kapsul',
  'Botol',
  'Strip',
  'Ampul',
  'Box',
  'pcs',
  'Gram'
];

/**
 * Mengisi data produk ke database
 */
async function seedProductsData() {
  dbLogger.info('Mulai proses seeding data produk...');

  try {
    // Cek koneksi database
    await db.sequelize.authenticate();
    dbLogger.info('Koneksi ke database berhasil.');

    // Hitung produk yang sudah ada
    const existingCount = await db.Product.count();
    dbLogger.info(`Database sudah memiliki ${existingCount} produk.`);

    // Jika sudah ada produk, konfirmasi
    if (existingCount > 0) {
      const shouldContinue = process.argv.includes('--force');
      if (!shouldContinue) {
        dbLogger.info('Database sudah memiliki data produk. Untuk menambahkan lebih banyak produk, gunakan --force');
        return;
      }
      dbLogger.info('Melanjutkan seeding walaupun sudah ada data (--force)');
    }

    // Jumlah produk yang akan dibuat
    const productCount = 100;
    const tolingCount = 15;
    
    // Data produk reguler
    const regularProducts = Array(productCount).fill(0).map((_, i) => ({
      id: uuidv4(),
      name: `Produk Farmasi ${i+1}`,
      sku: `SKU-${10000 + i}`,
      description: `Deskripsi lengkap untuk produk ${i+1}`,
      category: CATEGORIES[i % CATEGORIES.length],
      categoryColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      price: Math.floor(Math.random() * 95000) + 5000, // 5000 - 100000
      stock: Math.floor(Math.random() * 100) + 1, // 1 - 100
      unit: UNITS[i % UNITS.length],
      location: LOCATIONS[i % LOCATIONS.length],
      expiry: new Date(Date.now() + (Math.floor(Math.random() * 365) + 30) * 24 * 60 * 60 * 1000), // 30 - 395 days from now
      supplier: SUPPLIERS[i % SUPPLIERS.length],
      reorderPoint: Math.floor(Math.random() * 20) + 10, // 10 - 30
      isToling: false,
      isActive: true,
      tenantId: 'default-tenant',
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    // Data produk toling
    const tolingProducts = Array(tolingCount).fill(0).map((_, i) => ({
      id: uuidv4(),
      name: `Toling ${CATEGORIES[i % (CATEGORIES.length - 1)]} ${i+1}`,
      sku: `TL-${10000 + i}`,
      description: `Bahan baku untuk pembuatan ${CATEGORIES[i % (CATEGORIES.length - 1)]}`,
      category: 'Bahan Baku',
      categoryColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      price: Math.floor(Math.random() * 195000) + 105000, // 105000 - 300000
      stock: Math.floor(Math.random() * 50) + 5, // 5 - 55
      unit: 'Gram',
      location: LOCATIONS[i % LOCATIONS.length],
      expiry: new Date(Date.now() + (Math.floor(Math.random() * 365) + 180) * 24 * 60 * 60 * 1000), // 180 - 545 days from now
      supplier: SUPPLIERS[i % SUPPLIERS.length],
      reorderPoint: Math.floor(Math.random() * 10) + 5, // 5 - 15
      isToling: true,
      composition: `100% Bahan Aktif ${CATEGORIES[i % (CATEGORIES.length - 1)]}`,
      isActive: true,
      tenantId: 'default-tenant',
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    // Gabungkan semua produk
    const allProducts = [...regularProducts, ...tolingProducts];

    // Simpan ke database
    await db.Product.bulkCreate(allProducts);
    
    dbLogger.info(`Berhasil menambahkan ${productCount} produk reguler dan ${tolingCount} produk toling ke database.`);
    
    // Tampilkan statistik
    dbLogger.info('Statistik data produk:');
    dbLogger.info(`- Total produk: ${allProducts.length}`);
    dbLogger.info(`- Produk reguler: ${regularProducts.length}`);
    dbLogger.info(`- Produk toling: ${tolingProducts.length}`);
    
    // Hitung per kategori
    const categoryStats = CATEGORIES.reduce((acc, category) => {
      acc[category] = allProducts.filter(p => p.category === category).length;
      return acc;
    }, {});
    
    for (const [category, count] of Object.entries(categoryStats)) {
      dbLogger.info(`- Kategori ${category}: ${count} produk`);
    }
    
    dbLogger.info('Proses seeding data produk berhasil!');
    
  } catch (error) {
    dbLogger.error('Error saat seeding data produk:', error);
    throw error;
  } finally {
    // Tutup koneksi database
    try {
      await db.sequelize.close();
    } catch (error) {
      dbLogger.error('Error saat menutup koneksi database:', error);
    }
  }
}

// Jalankan seeding
seedProductsData()
  .then(() => {
    dbLogger.info('Seeding data produk selesai.');
    process.exit(0);
  })
  .catch(error => {
    dbLogger.error('Error saat seeding data produk:', error);
    process.exit(1);
  });
