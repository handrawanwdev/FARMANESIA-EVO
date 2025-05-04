/**
 * Model untuk NotificationCategory
 * Berfungsi untuk mengkategorikan notifikasi untuk pengelompokan
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const NotificationCategory = sequelize.define('NotificationCategory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  icon: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Ikon untuk kategori notifikasi'
  },
  color: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: '#ef4444',
    comment: 'Warna untuk kategori, defaultnya merah-500 sesuai skema warna aplikasi'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  priority: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Prioritas untuk pengurutan kategori'
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'notification_categories',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  indexes: [
    {
      fields: ['tenantId']
    },
    {
      fields: ['name', 'tenantId'],
      unique: true
    }
  ]
});

// Relasi dengan notifikasi akan ditambahkan di adapter

module.exports = NotificationCategory;
