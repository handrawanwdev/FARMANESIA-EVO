import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { up } from '../models/approvals/migrations/001-create-approvals-table';
import colors from 'colors';

// Load environment variables
dotenv.config();

async function runMigrations() {
  console.log(colors.cyan('🚀 Memulai migrasi database untuk modul approvals...'));
  
  const databaseUrl = process.env.DATABASE_URL || 'mysql://user:password@localhost:3306/farmanesia_evo';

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
    console.log(colors.green('✅ Koneksi database berhasil!'));

    // Buat objek QueryInterface dari instance Sequelize
    const queryInterface = sequelize.getQueryInterface();

    // Jalankan migrasi
    console.log(colors.yellow('⏳ Menjalankan migrasi tabel approvals...'));
    await up(queryInterface);
    console.log(colors.green('✅ Migrasi berhasil!'));

    console.log(colors.green('🎉 Semua migrasi berhasil dijalankan!'));
  } catch (error) {
    console.error(colors.red('❌ Error saat menjalankan migrasi:'), error);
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
