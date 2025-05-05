import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { up } from '../models/billing/migrations/001-create-billing-tables';

// Load environment variables
dotenv.config();

async function runMigrations() {
  console.log('🚀 Memulai migrasi database untuk modul billing...');
  
  const databaseUrl = process.env.DATABASE_URL || 'mysql://user:password@localhost:3306/farmanesia_billing';

  const sequelize = new Sequelize(databaseUrl, {
    dialect: 'mysql',
    logging: console.log,
    dialectOptions: {
      ssl: process.env.NODE_ENV === 'production' ? {
        require: true,
        rejectUnauthorized: false,
      } : false,
    },
  });

  try {
    // Test koneksi database
    await sequelize.authenticate();
    console.log('✅ Koneksi database berhasil!');

    // Buat objek QueryInterface dari instance Sequelize
    const queryInterface = sequelize.getQueryInterface();

    // Jalankan migrasi
    console.log('⏳ Menjalankan migrasi tabel billing...');
    await up(queryInterface, sequelize);
    console.log('✅ Migrasi berhasil!');

    console.log('🎉 Semua migrasi berhasil dijalankan!');
  } catch (error) {
    console.error('❌ Error saat menjalankan migrasi:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Jalankan migrasi jika file ini dieksekusi langsung (bukan diimpor)
if (require.main === module) {
  runMigrations().then(() => {
    process.exit(0);
  });
}

export default runMigrations;
