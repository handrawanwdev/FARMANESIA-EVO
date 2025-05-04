/**
 * Model untuk NotificationPreference
 * Berfungsi untuk menyimpan preferensi notifikasi pengguna
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const NotificationPreference = sequelize.define('NotificationPreference', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  categoryId: {
    type: DataTypes.UUID,
    allowNull: true,
    comment: 'ID kategori notifikasi, null berarti preferensi global'
  },
  email: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Apakah pengguna ingin menerima notifikasi via email'
  },
  push: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Apakah pengguna ingin menerima notifikasi push'
  },
  inApp: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Apakah pengguna ingin menerima notifikasi in-app'
  },
  sms: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Apakah pengguna ingin menerima notifikasi SMS'
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'notification_preferences',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  indexes: [
    {
      fields: ['userId', 'categoryId', 'tenantId'],
      unique: true
    },
    {
      fields: ['tenantId']
    }
  ]
});

module.exports = NotificationPreference;
