/**
 * Script untuk menguji konsistensi data antara Prisma dan Sequelize
 * Khusus untuk modul Purchasing
 * 
 * Cara penggunaan:
 * node scripts/test-purchasing-migration.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { Sequelize, DataTypes } = require('sequelize');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');

// Inisialisasi Prisma
const prisma = new PrismaClient();

// Inisialisasi Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false
  }
);

// Load models
const models = {};
const modelsPath = path.join(__dirname, '../server/sequelize/models');

fs.readdirSync(modelsPath)
  .filter(file => file.endsWith('.js'))
  .forEach(file => {
    const model = require(path.join(modelsPath, file))(sequelize, DataTypes);
    models[model.name] = model;
  });

// Associate models
Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

// Test function untuk membandingkan data Supplier
async function testSupplierData() {
  console.log(chalk.blue.bold('=== Pengujian Data Supplier ==='));
  try {
    // Ambil data dari Prisma
    const prismaSuppliers = await prisma.supplier.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(chalk.green(`✓ Prisma: Berhasil mengambil ${prismaSuppliers.length} supplier`));
    
    // Ambil data dari Sequelize
    const sequelizeSuppliers = await models.Supplier.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']]
    });
    
    console.log(chalk.green(`✓ Sequelize: Berhasil mengambil ${sequelizeSuppliers.length} supplier`));
    
    // Bandingkan jumlah data
    if (prismaSuppliers.length !== sequelizeSuppliers.length) {
      console.log(chalk.yellow(`⚠ Jumlah data tidak sama: Prisma (${prismaSuppliers.length}) vs Sequelize (${sequelizeSuppliers.length})`));
    } else {
      console.log(chalk.green(`✓ Jumlah data sama: ${prismaSuppliers.length}`));
    }
    
    // Bandingkan data
    if (prismaSuppliers.length > 0 && sequelizeSuppliers.length > 0) {
      // Pilih supplier pertama untuk dibandingkan
      const prismaSupplier = prismaSuppliers[0];
      const sequelizeSupplier = sequelizeSuppliers.find(s => s.id === prismaSupplier.id);
      
      if (sequelizeSupplier) {
        console.log(chalk.cyan('Membandingkan data supplier pertama:'));
        console.log(chalk.cyan(`ID: ${prismaSupplier.id}`));
        
        // Bandingkan beberapa properti penting
        compareValues('name', prismaSupplier.name, sequelizeSupplier.name);
        compareValues('contactPerson', prismaSupplier.contactPerson, sequelizeSupplier.contactPerson);
        compareValues('email', prismaSupplier.email, sequelizeSupplier.email);
        compareValues('phone', prismaSupplier.phone, sequelizeSupplier.phone);
        compareValues('status', prismaSupplier.status, sequelizeSupplier.status);
      } else {
        console.log(chalk.red(`✗ Tidak dapat menemukan supplier dengan ID ${prismaSupplier.id} di Sequelize`));
      }
    }
  } catch (error) {
    console.error(chalk.red('Error saat membandingkan data supplier:'), error);
  }
}

// Test function untuk membandingkan data Purchase Order
async function testPurchaseOrderData() {
  console.log(chalk.blue.bold('\n=== Pengujian Data Purchase Order ==='));
  try {
    // Ambil data dari Prisma
    const prismaPOs = await prisma.purchaseOrder.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        supplier: true,
        items: {
          include: {
            product: true
          }
        }
      }
    });
    
    console.log(chalk.green(`✓ Prisma: Berhasil mengambil ${prismaPOs.length} purchase order`));
    
    // Ambil data dari Sequelize
    const sequelizePOs = await models.PurchaseOrder.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [
        { model: models.Supplier },
        { 
          model: models.PurchaseOrderItem, 
          as: 'items',
          include: [{ model: models.Product }]
        }
      ]
    });
    
    console.log(chalk.green(`✓ Sequelize: Berhasil mengambil ${sequelizePOs.length} purchase order`));
    
    // Bandingkan jumlah data
    if (prismaPOs.length !== sequelizePOs.length) {
      console.log(chalk.yellow(`⚠ Jumlah data tidak sama: Prisma (${prismaPOs.length}) vs Sequelize (${sequelizePOs.length})`));
    } else {
      console.log(chalk.green(`✓ Jumlah data sama: ${prismaPOs.length}`));
    }
    
    // Bandingkan data
    if (prismaPOs.length > 0 && sequelizePOs.length > 0) {
      // Pilih purchase order pertama untuk dibandingkan
      const prismaPO = prismaPOs[0];
      const sequelizePO = sequelizePOs.find(po => po.id === prismaPO.id);
      
      if (sequelizePO) {
        console.log(chalk.cyan('Membandingkan data purchase order pertama:'));
        console.log(chalk.cyan(`ID: ${prismaPO.id}`));
        
        // Bandingkan beberapa properti penting
        compareValues('poNumber', prismaPO.poNumber, sequelizePO.poNumber);
        compareValues('status', prismaPO.status, sequelizePO.status);
        compareValues('total', prismaPO.total, sequelizePO.total);
        compareValues('supplierId', prismaPO.supplierId, sequelizePO.supplierId);
        
        // Bandingkan jumlah item
        const prismaItemCount = prismaPO.items?.length || 0;
        const sequelizeItemCount = sequelizePO.items?.length || 0;
        
        if (prismaItemCount !== sequelizeItemCount) {
          console.log(chalk.yellow(`⚠ Jumlah item tidak sama: Prisma (${prismaItemCount}) vs Sequelize (${sequelizeItemCount})`));
        } else {
          console.log(chalk.green(`✓ Jumlah item sama: ${prismaItemCount}`));
        }
      } else {
        console.log(chalk.red(`✗ Tidak dapat menemukan purchase order dengan ID ${prismaPO.id} di Sequelize`));
      }
    }
  } catch (error) {
    console.error(chalk.red('Error saat membandingkan data purchase order:'), error);
  }
}

// Test function untuk membandingkan data Goods Receipt
async function testGoodsReceiptData() {
  console.log(chalk.blue.bold('\n=== Pengujian Data Goods Receipt ==='));
  try {
    // Ambil data dari Prisma
    const prismaReceipts = await prisma.goodsReceipt.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        supplier: true,
        purchaseOrder: true,
        items: {
          include: {
            product: true
          }
        }
      }
    });
    
    console.log(chalk.green(`✓ Prisma: Berhasil mengambil ${prismaReceipts.length} goods receipt`));
    
    // Ambil data dari Sequelize
    const sequelizeReceipts = await models.GoodsReceipt.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [
        { model: models.Supplier },
        { model: models.PurchaseOrder },
        { 
          model: models.GoodsReceiptItem, 
          as: 'items',
          include: [{ model: models.Product }]
        }
      ]
    });
    
    console.log(chalk.green(`✓ Sequelize: Berhasil mengambil ${sequelizeReceipts.length} goods receipt`));
    
    // Bandingkan jumlah data
    if (prismaReceipts.length !== sequelizeReceipts.length) {
      console.log(chalk.yellow(`⚠ Jumlah data tidak sama: Prisma (${prismaReceipts.length}) vs Sequelize (${sequelizeReceipts.length})`));
    } else {
      console.log(chalk.green(`✓ Jumlah data sama: ${prismaReceipts.length}`));
    }
    
    // Bandingkan data
    if (prismaReceipts.length > 0 && sequelizeReceipts.length > 0) {
      // Pilih receipt pertama untuk dibandingkan
      const prismaReceipt = prismaReceipts[0];
      const sequelizeReceipt = sequelizeReceipts.find(r => r.id === prismaReceipt.id);
      
      if (sequelizeReceipt) {
        console.log(chalk.cyan('Membandingkan data goods receipt pertama:'));
        console.log(chalk.cyan(`ID: ${prismaReceipt.id}`));
        
        // Bandingkan beberapa properti penting
        compareValues('receiptNumber', prismaReceipt.receiptNumber, sequelizeReceipt.receiptNumber);
        compareValues('status', prismaReceipt.status, sequelizeReceipt.status);
        compareValues('supplierId', prismaReceipt.supplierId, sequelizeReceipt.supplierId);
        compareValues('purchaseOrderId', prismaReceipt.purchaseOrderId, sequelizeReceipt.purchaseOrderId);
        
        // Bandingkan jumlah item
        const prismaItemCount = prismaReceipt.items?.length || 0;
        const sequelizeItemCount = sequelizeReceipt.items?.length || 0;
        
        if (prismaItemCount !== sequelizeItemCount) {
          console.log(chalk.yellow(`⚠ Jumlah item tidak sama: Prisma (${prismaItemCount}) vs Sequelize (${sequelizeItemCount})`));
        } else {
          console.log(chalk.green(`✓ Jumlah item sama: ${prismaItemCount}`));
        }
      } else {
        console.log(chalk.red(`✗ Tidak dapat menemukan goods receipt dengan ID ${prismaReceipt.id} di Sequelize`));
      }
    }
  } catch (error) {
    console.error(chalk.red('Error saat membandingkan data goods receipt:'), error);
  }
}

// Helper untuk membandingkan nilai
function compareValues(field, prismaValue, sequelizeValue) {
  if (prismaValue === sequelizeValue) {
    console.log(chalk.green(`✓ ${field}: ${prismaValue}`));
  } else {
    console.log(chalk.red(`✗ ${field}: Prisma (${prismaValue}) vs Sequelize (${sequelizeValue})`));
  }
}

// Run tests
async function runTests() {
  console.log(chalk.bold.magenta('=== PENGUJIAN MIGRASI DATA PURCHASING DARI PRISMA KE SEQUELIZE ==='));
  console.log(chalk.gray('Menjalankan pengujian...'));
  
  try {
    await testSupplierData();
    await testPurchaseOrderData();
    await testGoodsReceiptData();
    
    console.log(chalk.bold.magenta('\n=== PENGUJIAN SELESAI ==='));
  } catch (error) {
    console.error(chalk.red('Error saat menjalankan pengujian:'), error);
  } finally {
    // Tutup koneksi
    await prisma.$disconnect();
    await sequelize.close();
  }
}

// Run the tests
runTests();
