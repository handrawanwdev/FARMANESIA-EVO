// Script untuk sinkronisasi model Sequelize ke database
const db = require('../models');

async function syncDatabase() {
  try {
    console.log('Memulai sinkronisasi database...');
    
    // Gunakan { force: true } untuk menghapus tabel yang ada dan membuatnya ulang
    // HATI-HATI: Ini akan menghapus SEMUA data!
    // Untuk lingkungan production, gunakan { force: false } atau { alter: true }
    await db.sequelize.sync({ force: true });
    
    console.log('Sinkronisasi database berhasil! Semua tabel telah dibuat.');
    process.exit(0);
  } catch (error) {
    console.error('Gagal sinkronisasi database:', error);
    process.exit(1);
  }
}

syncDatabase();
