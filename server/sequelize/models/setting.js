/**
 * Model untuk Setting
 * Berfungsi untuk menyimpan pengaturan aplikasi
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Setting = sequelize.define('Setting', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  key: {
    type: DataTypes.STRING,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Kategori pengaturan: general, appearance, notification, integration, dll'
  },
  value: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'settings',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  indexes: [
    {
      fields: ['tenantId']
    },
    {
      fields: ['category']
    },
    {
      fields: ['key', 'category', 'tenantId'],
      unique: true
    }
  ]
});

module.exports = Setting;
