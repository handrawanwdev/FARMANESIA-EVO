const { v4: uuidv4 } = require('uuid');
const db = require('../models');
const { logger } = require('../server/monitoring');

const dbLogger = logger.child({ service: 'database-seeder' });

async function seedDatabase() {
  dbLogger.info('Mulai proses seeding database...');
  
  try {
    // Pastikan database terkoneksi
    await db.sequelize.authenticate();
    dbLogger.info('Koneksi ke database berhasil.');
    
    // Cek apakah database sudah berisi data
    const documentCount = await db.Document.count();
    const receiptCount = await db.Receipt.count();
    
    if (documentCount > 0 || receiptCount > 0) {
      dbLogger.info('Database sudah berisi data. Proses seeding dibatalkan untuk menghindari duplikasi.');
      return;
    }
    
    // Buat beberapa contoh Document
    const documents = [
      {
        id: uuidv4(),
        filename: 'invoice-001.pdf',
        originalName: 'INVOICE-001.pdf',
        fileType: 'application/pdf',
        size: 250000,
        url: '/documents/invoice-001.pdf',
        thumbnailUrl: '/documents/thumbnails/invoice-001-thumb.jpg',
        description: 'Faktur pembelian obat bulan Januari',
        category: 'invoice',
        tags: ['invoice', 'pembelian', 'januari'],
        tenantId: 'default-tenant',
        createdAt: new Date(Date.now() - 86400000), // 1 hari yang lalu
        updatedAt: new Date(Date.now() - 86400000)
      },
      {
        id: uuidv4(),
        filename: 'delivery-note-001.pdf',
        originalName: 'SURAT-JALAN-001.pdf',
        fileType: 'application/pdf',
        size: 150000,
        url: '/documents/delivery-note-001.pdf',
        thumbnailUrl: '/documents/thumbnails/delivery-note-001-thumb.jpg',
        description: 'Surat jalan pengiriman obat',
        category: 'delivery-note',
        tags: ['delivery', 'pengiriman', 'surat-jalan'],
        tenantId: 'default-tenant',
        createdAt: new Date(Date.now() - 172800000), // 2 hari yang lalu
        updatedAt: new Date(Date.now() - 172800000)
      },
      {
        id: uuidv4(),
        filename: 'qc-report-001.pdf',
        originalName: 'LAPORAN-QC-BATCH-123.pdf',
        fileType: 'application/pdf',
        size: 350000,
        url: '/documents/qc-report-001.pdf',
        thumbnailUrl: '/documents/thumbnails/qc-report-001-thumb.jpg',
        description: 'Laporan Quality Control Batch 123',
        category: 'quality-check',
        tags: ['qc', 'laporan', 'batch-123'],
        tenantId: 'default-tenant',
        createdAt: new Date(Date.now() - 259200000), // 3 hari yang lalu
        updatedAt: new Date(Date.now() - 259200000)
      }
    ];
    
    // Buat beberapa contoh Receipt
    const receiptId1 = uuidv4();
    const receiptId2 = uuidv4();
    
    const receipts = [
      {
        id: receiptId1,
        receiptNumber: 'R-2025-001',
        date: new Date(),
        supplierName: 'PT Supplier Farmasi Utama',
        status: 'complete',
        invoiceNumber: 'INV-2025-001',
        notes: 'Penerimaan barang rutin bulanan',
        subtotal: 5000000,
        tax: 550000,
        total: 5550000,
        tenantId: 'default-tenant',
        createdAt: new Date(Date.now() - 86400000), // 1 hari yang lalu
        updatedAt: new Date(Date.now() - 86400000)
      },
      {
        id: receiptId2,
        receiptNumber: 'R-2025-002',
        date: new Date(),
        supplierName: 'PT Distributor Obat Nasional',
        status: 'pending',
        invoiceNumber: 'INV-2025-002',
        notes: 'Penerimaan barang tambahan',
        subtotal: 3000000,
        tax: 330000,
        total: 3330000,
        tenantId: 'default-tenant',
        createdAt: new Date(), // Hari ini
        updatedAt: new Date()
      }
    ];
    
    // Buat beberapa contoh produk terlebih dahulu
    const productId1 = uuidv4();
    const productId2 = uuidv4();
    const productId3 = uuidv4();
    
    const products = [
      {
        id: productId1,
        name: 'Paracetamol 500mg',
        sku: 'MED-P500',
        description: 'Obat untuk meredakan nyeri ringan hingga sedang',
        category: 'OBAT',
        price: 1000,
        stock: 1000,
        unit: 'tablet',
        minimumStock: 100,
        isActive: true,
        tenantId: 'default-tenant',
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 86400000)
      },
      {
        id: productId2,
        name: 'Amoxicillin 500mg',
        sku: 'MED-A500',
        description: 'Antibiotik untuk infeksi bakteri',
        category: 'OBAT',
        price: 2000,
        stock: 500,
        unit: 'capsule',
        minimumStock: 50,
        isActive: true,
        tenantId: 'default-tenant',
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 86400000)
      },
      {
        id: productId3,
        name: 'Vitamin C 1000mg',
        sku: 'VIT-C1000',
        description: 'Suplemen vitamin untuk meningkatkan imunitas',
        category: 'SUPLEMEN',
        price: 5000,
        stock: 200,
        unit: 'tablet',
        minimumStock: 20,
        isActive: true,
        tenantId: 'default-tenant',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    // Buat beberapa contoh ReceiptItem
    const receiptItems = [
      {
        id: uuidv4(),
        receiptId: receiptId1,
        productId: productId1, // Tambahkan productId yang valid
        productName: 'Paracetamol 500mg',
        productSku: 'MED-P500',
        quantity: 1000,
        receivedQuantity: 1000,
        unit: 'tablet',
        unitPrice: 1000,
        subtotal: 1000000,
        taxPercentage: 11,
        taxAmount: 110000,
        total: 1110000,
        batch: 'BATCH-2025-001',
        expiryDate: new Date(Date.now() + 31536000000), // 1 tahun dari sekarang
        tenantId: 'default-tenant',
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 86400000)
      },
      {
        id: uuidv4(),
        receiptId: receiptId1,
        productId: productId2, // Tambahkan productId yang valid
        productName: 'Amoxicillin 500mg',
        productSku: 'MED-A500',
        quantity: 500,
        receivedQuantity: 500,
        unit: 'capsule',
        unitPrice: 2000,
        subtotal: 1000000,
        taxPercentage: 11,
        taxAmount: 110000,
        total: 1110000,
        batch: 'BATCH-2025-002',
        expiryDate: new Date(Date.now() + 15768000000), // 6 bulan dari sekarang
        tenantId: 'default-tenant',
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 86400000)
      },
      {
        id: uuidv4(),
        receiptId: receiptId2,
        productId: productId3, // Tambahkan productId yang valid
        productName: 'Vitamin C 1000mg',
        productSku: 'VIT-C1000',
        quantity: 200,
        receivedQuantity: 200,
        unit: 'tablet',
        unitPrice: 5000,
        subtotal: 1000000,
        taxPercentage: 11,
        taxAmount: 110000,
        total: 1110000,
        batch: 'BATCH-2025-003',
        expiryDate: new Date(Date.now() + 47304000000), // 18 bulan dari sekarang
        tenantId: 'default-tenant',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    // Masukkan data ke database
    await db.Document.bulkCreate(documents);
    dbLogger.info(`Berhasil membuat ${documents.length} dokumen`);
    
    await db.Product.bulkCreate(products);
    dbLogger.info(`Berhasil membuat ${products.length} produk`);
    
    await db.Receipt.bulkCreate(receipts);
    dbLogger.info(`Berhasil membuat ${receipts.length} penerimaan barang`);
    
    await db.ReceiptItem.bulkCreate(receiptItems);
    dbLogger.info(`Berhasil membuat ${receiptItems.length} item penerimaan`);
    
    dbLogger.info('Proses seeding database berhasil!');
  } catch (error) {
    dbLogger.error('Error saat seeding database:', error);
    throw error;
  }
}

// Jalankan fungsi seeding jika file ini dijalankan langsung
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding database selesai.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error saat seeding database:', error);
      process.exit(1);
    });
} else {
  // Export untuk digunakan di file lain
  module.exports = seedDatabase;
}
