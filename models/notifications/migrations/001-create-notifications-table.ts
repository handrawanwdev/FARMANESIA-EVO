import { QueryInterface, DataTypes } from 'sequelize';

/**
 * Migration untuk membuat tabel notifications
 */
export async function up(queryInterface: QueryInterface): Promise<void> {
  // Buat tabel notifications
  await queryInterface.createTable('notifications', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    user_id: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'ID user yang menerima notifikasi'
    },
    tenant_id: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'ID tenant untuk multi-tenancy'
    },
    type: {
      type: DataTypes.ENUM('billing', 'inventory', 'finance', 'purchasing', 'system', 'approvals', 'other'),
      allowNull: false,
      comment: 'Kategori modul notifikasi'
    },
    sub_type: {
      type: DataTypes.STRING,
      comment: 'Sub-tipe notifikasi, spesifik untuk setiap modul'
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Judul notifikasi'
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'Konten pesan notifikasi'
    },
    status: {
      type: DataTypes.ENUM('unread', 'read', 'archived'),
      allowNull: false,
      defaultValue: 'unread',
      comment: 'Status notifikasi: unread, read, archived'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'Waktu pembuatan notifikasi'
    },
    read_at: {
      type: DataTypes.DATE,
      comment: 'Waktu notifikasi dibaca'
    },
    url: {
      type: DataTypes.STRING,
      comment: 'URL untuk aksi atau navigasi terkait notifikasi'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      allowNull: false,
      defaultValue: 'medium',
      comment: 'Prioritas notifikasi: low, medium, high'
    },
    action_required: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Apakah notifikasi memerlukan tindakan dari pengguna'
    },
    expires_at: {
      type: DataTypes.DATE,
      comment: 'Waktu kedaluwarsa notifikasi (opsional)'
    },
    related_entity_id: {
      type: DataTypes.STRING,
      comment: 'ID entitas terkait (mis. ID invoice, ID pesanan, dll.)'
    },
    related_entity_type: {
      type: DataTypes.STRING,
      comment: 'Tipe entitas terkait'
    },
    icon: {
      type: DataTypes.STRING,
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

/**
 * Rollback migration - hapus tabel notifications
 */
export async function down(queryInterface: QueryInterface): Promise<void> {
  await queryInterface.dropTable('notifications');
}
