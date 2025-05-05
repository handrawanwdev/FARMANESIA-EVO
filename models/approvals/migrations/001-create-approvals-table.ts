import { QueryInterface, DataTypes } from 'sequelize';

/**
 * Migration untuk membuat tabel approvals
 */
export async function up(queryInterface: QueryInterface): Promise<void> {
  // Buat tabel approvals
  await queryInterface.createTable('approvals', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Tipe approval: stock_opname, purchase_order, schedule_change, dll',
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Nama deskriptif dari permintaan approval',
    },
    submitted_by: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'User yang mengajukan permintaan approval',
    },
    submitter_role: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Peran/jabatan user yang mengajukan approval',
    },
    submitted_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'Waktu pengajuan approval',
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
      comment: 'Status approval: pending, approved, rejected',
    },
    status_color: {
      type: DataTypes.STRING,
      comment: 'Kode warna untuk visualisasi status (red-orange theme)',
    },
    urgency: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      defaultValue: 'medium',
      comment: 'Tingkat urgensi: low, medium, high',
    },
    urgency_color: {
      type: DataTypes.STRING,
      comment: 'Kode warna untuk visualisasi urgensi (red-orange theme)',
    },
    notes: {
      type: DataTypes.TEXT,
      comment: 'Catatan atau deskripsi detil permintaan',
    },
    summary: {
      type: DataTypes.TEXT,
      comment: 'Ringkasan informasi penting untuk tampilan cepat',
    },
    approved_by: {
      type: DataTypes.STRING,
      comment: 'User yang menyetujui/menolak permintaan',
    },
    approved_at: {
      type: DataTypes.DATE,
      comment: 'Waktu persetujuan/penolakan',
    },
    related_data_id: {
      type: DataTypes.STRING,
      comment: 'ID referensi ke data terkait (misal: ID PO, Stock Opname, dll)',
    },
    related_data_type: {
      type: DataTypes.STRING,
      comment: 'Tipe data terkait untuk relasi',
    },
    tenant_id: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'ID tenant untuk multi-tenancy',
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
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
}

/**
 * Rollback migration - hapus tabel approvals
 */
export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.dropTable('approvals');
}
