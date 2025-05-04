/**
 * Model untuk Notification
 * Berfungsi untuk menyimpan notifikasi untuk pengguna di aplikasi
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Notification = sequelize.define('Notification', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'ID pengguna yang menerima notifikasi'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Tipe notifikasi: info, warning, error, success'
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  link: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Link navigasi terkait notifikasi'
  },
  sourceType: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Tipe sumber notifikasi: system, user, module'
  },
  sourceId: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'ID entitas yang menghasilkan notifikasi'
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {},
    comment: 'Data tambahan untuk notifikasi'
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'notifications',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['tenantId']
    },
    {
      fields: ['isRead']
    },
    {
      fields: ['type']
    },
    {
      fields: ['createdAt']
    }
  ]
});

// Relasi dengan User (jika diperlukan)
// Notification.belongsTo(User, { foreignKey: 'userId' });

module.exports = Notification;
