/**
 * Script untuk menguji konsistensi data antara Prisma dan Sequelize
 * Khusus untuk modul Customers
 * 
 * Cara penggunaan:
 * node scripts/test-customers-migration.js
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

// Test function untuk membandingkan data Customer
async function testCustomerData() {
  console.log(chalk.blue.bold('=== Pengujian Data Customer ==='));
  try {
    // Ambil data dari Prisma
    const prismaCustomers = await prisma.customer.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' }
    });
    
    console.log(chalk.green(`✓ Prisma: Berhasil mengambil ${prismaCustomers.length} customer`));
    
    // Ambil data dari Sequelize
    const sequelizeCustomers = await models.Customer.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']]
    });
    
    console.log(chalk.green(`✓ Sequelize: Berhasil mengambil ${sequelizeCustomers.length} customer`));
    
    // Bandingkan jumlah data
    if (prismaCustomers.length !== sequelizeCustomers.length) {
      console.log(chalk.yellow(`⚠ Jumlah data tidak sama: Prisma (${prismaCustomers.length}) vs Sequelize (${sequelizeCustomers.length})`));
    } else {
      console.log(chalk.green(`✓ Jumlah data sama: ${prismaCustomers.length}`));
    }
    
    // Bandingkan data
    if (prismaCustomers.length > 0 && sequelizeCustomers.length > 0) {
      // Pilih customer pertama untuk dibandingkan
      const prismaCustomer = prismaCustomers[0];
      const sequelizeCustomer = sequelizeCustomers.find(c => c.id === prismaCustomer.id);
      
      if (sequelizeCustomer) {
        console.log(chalk.cyan('Membandingkan data customer pertama:'));
        console.log(chalk.cyan(`ID: ${prismaCustomer.id}`));
        
        // Bandingkan beberapa properti penting
        compareValues('name', prismaCustomer.name, sequelizeCustomer.name);
        compareValues('email', prismaCustomer.email, sequelizeCustomer.email);
        compareValues('phone', prismaCustomer.phone, sequelizeCustomer.phone);
        compareValues('address', prismaCustomer.address, sequelizeCustomer.address);
      } else {
        console.log(chalk.red(`✗ Tidak dapat menemukan customer dengan ID ${prismaCustomer.id} di Sequelize`));
      }
    }
  } catch (error) {
    console.error(chalk.red('Error saat membandingkan data customer:'), error);
  }
}

// Test function untuk membandingkan transaksi customer
async function testCustomerTransactions() {
  console.log(chalk.blue.bold('\n=== Pengujian Transaksi Customer ==='));
  try {
    // Pilih customer yang memiliki transaksi
    const prismaCustomersWithTx = await prisma.customer.findMany({
      where: {
        transactions: {
          some: {}
        }
      },
      take: 5,
      include: {
        transactions: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    
    if (prismaCustomersWithTx.length === 0) {
      console.log(chalk.yellow('⚠ Tidak ada customer dengan transaksi di Prisma'));
      return;
    }
    
    console.log(chalk.green(`✓ Prisma: Berhasil mengambil ${prismaCustomersWithTx.length} customer dengan transaksi`));
    
    // Pilih customer pertama untuk dibandingkan
    const prismaCustomer = prismaCustomersWithTx[0];
    
    // Ambil data yang sama di Sequelize
    const sequelizeCustomer = await models.Customer.findOne({
      where: { id: prismaCustomer.id },
      include: [
        {
          model: models.Transaction,
          limit: 5,
          order: [['createdAt', 'DESC']]
        }
      ]
    });
    
    if (!sequelizeCustomer) {
      console.log(chalk.red(`✗ Tidak dapat menemukan customer dengan ID ${prismaCustomer.id} di Sequelize`));
      return;
    }
    
    console.log(chalk.cyan(`Membandingkan transaksi untuk customer: ${prismaCustomer.name}`));
    
    // Bandingkan jumlah transaksi
    const prismaTxCount = prismaCustomer.transactions.length;
    const sequelizeTxCount = sequelizeCustomer.Transactions ? sequelizeCustomer.Transactions.length : 0;
    
    if (prismaTxCount !== sequelizeTxCount) {
      console.log(chalk.yellow(`⚠ Jumlah transaksi tidak sama: Prisma (${prismaTxCount}) vs Sequelize (${sequelizeTxCount})`));
    } else {
      console.log(chalk.green(`✓ Jumlah transaksi sama: ${prismaTxCount}`));
    }
    
    // Bandingkan transaksi pertama jika ada
    if (prismaTxCount > 0 && sequelizeTxCount > 0) {
      const prismaTx = prismaCustomer.transactions[0];
      const sequelizeTx = sequelizeCustomer.Transactions.find(tx => tx.id === prismaTx.id);
      
      if (sequelizeTx) {
        console.log(chalk.cyan(`Membandingkan transaksi dengan ID: ${prismaTx.id}`));
        compareValues('total', prismaTx.total, sequelizeTx.total);
        compareValues('status', prismaTx.status, sequelizeTx.status);
        compareValues('paymentMethod', prismaTx.paymentMethod, sequelizeTx.paymentMethod);
      } else {
        console.log(chalk.red(`✗ Tidak dapat menemukan transaksi dengan ID ${prismaTx.id} di Sequelize`));
      }
    }
  } catch (error) {
    console.error(chalk.red('Error saat membandingkan transaksi customer:'), error);
  }
}

// Test function untuk membandingkan data CustomerNote
async function testCustomerNotes() {
  console.log(chalk.blue.bold('\n=== Pengujian Data Customer Notes ==='));
  try {
    // Cek apakah tabel customer_notes ada di Prisma
    let hasCustomerNotes = true;
    try {
      await prisma.customerNote.findFirst();
    } catch (e) {
      hasCustomerNotes = false;
      console.log(chalk.yellow('⚠ Tabel CustomerNote tidak ada di Prisma schema'));
    }
    
    if (!hasCustomerNotes) {
      console.log(chalk.yellow('⚠ Melewati pengujian customer notes'));
      return;
    }
    
    // Ambil data dari Prisma
    const prismaNotes = await prisma.customerNote.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true
      }
    });
    
    console.log(chalk.green(`✓ Prisma: Berhasil mengambil ${prismaNotes.length} customer notes`));
    
    // Ambil data dari Sequelize
    const sequelizeNotes = await models.CustomerNote.findAll({
      limit: 10,
      order: [['createdAt', 'DESC']],
      include: [
        { model: models.Customer }
      ]
    });
    
    console.log(chalk.green(`✓ Sequelize: Berhasil mengambil ${sequelizeNotes.length} customer notes`));
    
    // Bandingkan jumlah data
    if (prismaNotes.length !== sequelizeNotes.length) {
      console.log(chalk.yellow(`⚠ Jumlah data tidak sama: Prisma (${prismaNotes.length}) vs Sequelize (${sequelizeNotes.length})`));
    } else {
      console.log(chalk.green(`✓ Jumlah data sama: ${prismaNotes.length}`));
    }
    
    // Bandingkan data
    if (prismaNotes.length > 0 && sequelizeNotes.length > 0) {
      // Pilih note pertama untuk dibandingkan
      const prismaNote = prismaNotes[0];
      const sequelizeNote = sequelizeNotes.find(n => n.id === prismaNote.id);
      
      if (sequelizeNote) {
        console.log(chalk.cyan('Membandingkan data customer note pertama:'));
        console.log(chalk.cyan(`ID: ${prismaNote.id}`));
        
        // Bandingkan beberapa properti penting
        compareValues('note', prismaNote.note, sequelizeNote.note);
        compareValues('customerId', prismaNote.customerId, sequelizeNote.customerId);
      } else {
        console.log(chalk.red(`✗ Tidak dapat menemukan customer note dengan ID ${prismaNote.id} di Sequelize`));
      }
    }
  } catch (error) {
    console.error(chalk.red('Error saat membandingkan data customer notes:'), error);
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
  console.log(chalk.bold.magenta('=== PENGUJIAN MIGRASI DATA CUSTOMERS DARI PRISMA KE SEQUELIZE ==='));
  console.log(chalk.gray('Menjalankan pengujian...'));
  
  try {
    await testCustomerData();
    await testCustomerTransactions();
    await testCustomerNotes();
    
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
