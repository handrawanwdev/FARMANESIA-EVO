const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');
const path = require('path');
const colors = require('colors');

// Load environment variables
dotenv.config();

/**
 * Fungsi ini menjalankan migrasi tabel approvals
 */
async function runMigrations() {
  console.log(colors.cyan('🚀 Memulai migrasi database untuk modul approvals...'));
  
  // Gunakan DATABASE_URL dari environment variable atau default
  const databaseUrl = process.env.DATABASE_URL || 'mysql://user:password@localhost:3306/farmanesia_evo';

  // Inisialisasi instance Sequelize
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

    // Definisi migrasi (ini adalah konversi manual dari file TypeScript)
    const up = async (queryInterface) => {
      // Buat tabel approvals
      await queryInterface.createTable('approvals', {
        id: {
          type: Sequelize.STRING,
          primaryKey: true,
          allowNull: false,
        },
        type: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'Tipe approval: stock_opname, purchase_order, schedule_change, dll',
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'Nama deskriptif dari permintaan approval',
        },
        submitted_by: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'User yang mengajukan permintaan approval',
        },
        submitter_role: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'Peran/jabatan user yang mengajukan approval',
        },
        submitted_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW,
          comment: 'Waktu pengajuan approval',
        },
        status: {
          type: Sequelize.ENUM('pending', 'approved', 'rejected'),
          allowNull: false,
          defaultValue: 'pending',
          comment: 'Status approval: pending, approved, rejected',
        },
        status_color: {
          type: Sequelize.STRING,
          comment: 'Kode warna untuk visualisasi status (red-orange theme)',
        },
        urgency: {
          type: Sequelize.ENUM('low', 'medium', 'high'),
          defaultValue: 'medium',
          comment: 'Tingkat urgensi: low, medium, high',
        },
        urgency_color: {
          type: Sequelize.STRING,
          comment: 'Kode warna untuk visualisasi urgensi (red-orange theme)',
        },
        notes: {
          type: Sequelize.TEXT,
          comment: 'Catatan atau deskripsi detil permintaan',
        },
        summary: {
          type: Sequelize.TEXT,
          comment: 'Ringkasan informasi penting untuk tampilan cepat',
        },
        approved_by: {
          type: Sequelize.STRING,
          comment: 'User yang menyetujui/menolak permintaan',
        },
        approved_at: {
          type: Sequelize.DATE,
          comment: 'Waktu persetujuan/penolakan',
        },
        related_data_id: {
          type: Sequelize.STRING,
          comment: 'ID referensi ke data terkait (misal: ID PO, Stock Opname, dll)',
        },
        related_data_type: {
          type: Sequelize.STRING,
          comment: 'Tipe data terkait untuk relasi',
        },
        tenant_id: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'ID tenant untuk multi-tenancy',
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW,
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.NOW,
        },
      });

      // Buat indeks untuk optimasi query
      await queryInterface.addIndex('approvals', ['tenant_id'], {
        name: 'approvals_tenant_id_index',
      });

      await queryInterface.addIndex('approvals', ['status'], {
        name: 'approvals_status_index',
      });

      await queryInterface.addIndex('approvals', ['type'], {
        name: 'approvals_type_index',
      });

      await queryInterface.addIndex('approvals', ['submitted_at'], {
        name: 'approvals_submitted_at_index',
      });
    };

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

// Jalankan migrasi
runMigrations().then(() => {
  process.exit(0);
});
