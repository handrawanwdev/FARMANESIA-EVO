/**
 * Script untuk menjalankan migrasi tabel notifications
 * Mengikuti pola yang sama dengan modul lain di FARMANESIA-EVO
 */
const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');
const colors = require('colors');

// Load environment variables
dotenv.config();

async function runMigrations() {
  console.log(colors.cyan('🚀 Memulai migrasi database untuk modul notifications...'));
  
  // Database connection URL from environment or default
  const databaseUrl = process.env.DATABASE_URL || 'mysql://user:password@localhost:3306/farmanesia_evo';

  // Initialize Sequelize with proper database URL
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

    // Definisi migrasi (konversi manual dari file TypeScript)
    async function up(queryInterface) {
      // Buat tabel notifications
      await queryInterface.createTable('notifications', {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.UUIDV4,
          primaryKey: true,
          allowNull: false
        },
        user_id: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'ID user yang menerima notifikasi'
        },
        tenant_id: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'ID tenant untuk multi-tenancy'
        },
        type: {
          type: Sequelize.ENUM('billing', 'inventory', 'finance', 'purchasing', 'system', 'approvals', 'other'),
          allowNull: false,
          comment: 'Kategori modul notifikasi'
        },
        sub_type: {
          type: Sequelize.STRING,
          comment: 'Sub-tipe notifikasi, spesifik untuk setiap modul'
        },
        title: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'Judul notifikasi'
        },
        message: {
          type: Sequelize.TEXT,
          allowNull: false,
          comment: 'Konten pesan notifikasi'
        },
        status: {
          type: Sequelize.ENUM('unread', 'read', 'archived'),
          allowNull: false,
          defaultValue: 'unread',
          comment: 'Status notifikasi: unread, read, archived'
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW,
          comment: 'Waktu pembuatan notifikasi'
        },
        read_at: {
          type: Sequelize.DATE,
          comment: 'Waktu notifikasi dibaca'
        },
        url: {
          type: Sequelize.STRING,
          comment: 'URL untuk aksi atau navigasi terkait notifikasi'
        },
        priority: {
          type: Sequelize.ENUM('low', 'medium', 'high'),
          allowNull: false,
          defaultValue: 'medium',
          comment: 'Prioritas notifikasi: low, medium, high'
        },
        action_required: {
          type: Sequelize.BOOLEAN,
          defaultValue: false,
          comment: 'Apakah notifikasi memerlukan tindakan dari pengguna'
        },
        expires_at: {
          type: Sequelize.DATE,
          comment: 'Waktu kedaluwarsa notifikasi (opsional)'
        },
        related_entity_id: {
          type: Sequelize.STRING,
          comment: 'ID entitas terkait (mis. ID invoice, ID pesanan, dll.)'
        },
        related_entity_type: {
          type: Sequelize.STRING,
          comment: 'Tipe entitas terkait'
        },
        icon: {
          type: Sequelize.STRING,
          comment: 'Nama icon atau path untuk visualisasi (opsional)'
        }
      });

      // Buat indeks untuk optimasi query
      await queryInterface.addIndex('notifications', ['user_id', 'tenant_id'], {
        name: 'notifications_user_tenant'
      });

      await queryInterface.addIndex('notifications', ['status'], {
        name: 'notifications_status'
      });

      await queryInterface.addIndex('notifications', ['created_at'], {
        name: 'notifications_created_at'
      });
    }

    // Jalankan migrasi
    const queryInterface = sequelize.getQueryInterface();
    console.log(colors.yellow('⏳ Menjalankan migrasi tabel notifications...'));
    await up(queryInterface);
    console.log(colors.green('✅ Migrasi tabel notifications berhasil!'));

    console.log(colors.green('🎉 Semua migrasi berhasil dijalankan!'));
  } catch (error) {
    console.error(colors.red('❌ Error saat menjalankan migrasi:'), error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Jalankan migrasi
runMigrations().then(() => {
  process.exit(0);
});
