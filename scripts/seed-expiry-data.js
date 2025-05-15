const { v4: uuidv4 } = require('uuid');
const db = require('../models');
const { logger } = require('../server/monitoring');

const dbLogger = logger.child({ service: 'expiry-seeder' });

// Categories, locations, suppliers for generating sample data
const CATEGORIES = ["Analgesik", "Antibiotik", "Vitamin", "Suplemen", "Antihistamin", "Antiseptik", "Antidiabetes"];
const LOCATIONS = ["Rak A", "Rak B", "Rak C", "Rak D", "Gudang Utama"];
const SUPPLIERS = ["PT. Farma Utama", "CV. Sehat Sentosa", "PT. Medika Jaya", "PT. Sarana Husada", "CV. Prima Farma"];

// Calculate days between two dates
function getDaysBetween(date1, date2) {
  const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
  const diffDays = Math.round(Math.abs((date1.getTime() - date2.getTime()) / oneDay));
  return diffDays;
}

// Calculate expiry status
function calculateStatus(expiryDate) {
  const today = new Date();
  const diffDays = getDaysBetween(today, expiryDate) * (expiryDate > today ? 1 : -1);
  
  if (diffDays <= 0) return 'expired';
  if (diffDays <= 30) return 'critical';
  if (diffDays <= 90) return 'warning';
  return 'good';
}

async function seedExpiryData() {
  dbLogger.info('Mulai proses seeding data kadaluarsa...');
  
  try {
    // Pastikan database terkoneksi
    await db.sequelize.authenticate();
    dbLogger.info('Koneksi ke database berhasil.');
    
    // Cek apakah database sudah berisi data kadaluarsa
    const expiryCount = await db.ProductExpiry.count();
    
    if (expiryCount > 0) {
      dbLogger.info(`Database sudah berisi ${expiryCount} data kadaluarsa. Proses seeding dibatalkan untuk menghindari duplikasi.`);
      return;
    }
    
    // Ambil produk yang tersedia untuk ditambahkan data kadaluarsa
    let products = [];
    try {
      products = await db.Product.findAll({ limit: 20 });
      dbLogger.info(`Ditemukan ${products.length} produk untuk data kadaluarsa.`);
    } catch (error) {
      dbLogger.warn('Gagal mengambil produk dari database, menggunakan produk dummy:', error);
    }
      
    // Jika tidak ada produk di database, buat produk dummy
    if (!products || products.length === 0) {
      dbLogger.info('Tidak ada produk di database, membuat 20 produk dummy untuk data kadaluarsa');
      
      products = Array(20).fill(0).map((_, i) => ({
        id: uuidv4(),
        name: `Produk Dummy ${i+1}`,
        sku: `SKU-${10000 + i}`,
        category: CATEGORIES[i % CATEGORIES.length],
        toJSON() { return this; }
      }));
      
      // Opsional: Simpan produk dummy ke database
      try {
        const productsToSave = products.map(p => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          category: p.category,
          price: Math.floor(Math.random() * 95000) + 5000,
          stock: Math.floor(Math.random() * 100) + 10,
          unit: 'pcs',
          isActive: true,
          tenantId: 'default-tenant',
          createdAt: new Date(),
          updatedAt: new Date()
        }));
        
        await db.Product.bulkCreate(productsToSave);
        dbLogger.info('Berhasil menyimpan 20 produk dummy ke database');
      } catch (saveError) {
        dbLogger.warn('Gagal menyimpan produk dummy ke database:', saveError);
        // Lanjutkan dengan produk dummy yang tidak disimpan ke database
      }
    }
    
    // Buat data kadaluarsa
    const expiryItems = [];
    const today = new Date();
    
    // Buat item dengan status yang berbeda-beda
    const statusDistribution = {
      expired: 10,
      critical: 15,
      warning: 20,
      good: 5
    };
    
    let itemCounter = 0;
    
    // Buat item berdasarkan distribusi status
    for (const [status, count] of Object.entries(statusDistribution)) {
      for (let i = 0; i < count; i++) {
        const productIndex = itemCounter % products.length;
        const product = products[productIndex];
        
        // Generate expiry date based on status
        let daysOffset;
        switch (status) {
          case 'expired':
            daysOffset = -1 * (Math.floor(Math.random() * 180) + 1); // 1-180 days in the past
            break;
          case 'critical':
            daysOffset = Math.floor(Math.random() * 30) + 1; // 1-30 days in the future
            break;
          case 'warning':
            daysOffset = Math.floor(Math.random() * (90 - 31)) + 31; // 31-90 days in the future
            break;
          case 'good':
            daysOffset = Math.floor(Math.random() * 275) + 91; // 91-365 days in the future
            break;
        }
        
        const expiryDate = new Date(today);
        expiryDate.setDate(today.getDate() + daysOffset);
        
        // Generate manufactured date (1-3 years before expiry)
        const manufacturedDate = new Date(expiryDate);
        manufacturedDate.setFullYear(expiryDate.getFullYear() - (Math.floor(Math.random() * 3) + 1));
        
        // Random stock between 5 and 100
        const currentStock = Math.floor(Math.random() * 95) + 5;
        
        // Random cost price between 5,000 and 100,000
        const costPrice = Math.floor(Math.random() * 95000) + 5000;
        
        expiryItems.push({
          id: uuidv4(),
          productId: product.id,
          productName: product.name,
          sku: product.sku || `SKU-${10000 + itemCounter}`,
          batchNumber: `BATCH-${String.fromCharCode(65 + (itemCounter % 26))}${Math.floor(itemCounter / 26) + 1}`,
          expiryDate,
          manufacturedDate,
          currentStock,
          initialStock: currentStock + Math.floor(Math.random() * 50), // Add some sold amount
          costPrice,
          category: product.category || CATEGORIES[itemCounter % CATEGORIES.length],
          location: LOCATIONS[itemCounter % LOCATIONS.length],
          supplier: SUPPLIERS[itemCounter % SUPPLIERS.length],
          status: calculateStatus(expiryDate),
          actionTaken: 'none',
          tenantId: 'default-tenant',
          createdAt: new Date(Date.now() - (Math.random() * 30 * 86400000)), // 0-30 days ago
          updatedAt: new Date()
        });
        
        itemCounter++;
      }
    }
    
    // Simpan ke database
    await db.ProductExpiry.bulkCreate(expiryItems);
    dbLogger.info(`Berhasil membuat ${expiryItems.length} data produk kadaluarsa.`);
    
    // Detail statistik
    const expiredCount = expiryItems.filter(item => item.status === 'expired').length;
    const criticalCount = expiryItems.filter(item => item.status === 'critical').length;
    const warningCount = expiryItems.filter(item => item.status === 'warning').length;
    const goodCount = expiryItems.filter(item => item.status === 'good').length;
    
    dbLogger.info('Rincian data kadaluarsa:');
    dbLogger.info(`- Sudah kadaluarsa: ${expiredCount}`);
    dbLogger.info(`- Status kritis (30 hari): ${criticalCount}`);
    dbLogger.info(`- Status peringatan (90 hari): ${warningCount}`);
    dbLogger.info(`- Status baik: ${goodCount}`);
    
    dbLogger.info('Proses seeding data kadaluarsa berhasil!');
  } catch (error) {
    dbLogger.error('Error saat seeding data kadaluarsa:', error);
    throw error;
  }
}

// Jalankan fungsi seeding jika file ini dijalankan langsung
if (require.main === module) {
  seedExpiryData()
    .then(() => {
      console.log('Seeding data kadaluarsa selesai.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error saat seeding data kadaluarsa:', error);
      process.exit(1);
    });
} else {
  // Export untuk digunakan di file lain
  module.exports = seedExpiryData;
}
