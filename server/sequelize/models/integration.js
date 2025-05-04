/**
 * Model untuk Integration
 * Berfungsi untuk menyimpan data integrasi dengan sistem eksternal
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Integration = sequelize.define('Integration', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Tipe integrasi: erp, accounting, crm, marketing, dll'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  apiEndpoint: {
    type: DataTypes.STRING,
    allowNull: true
  },
  apiKey: {
    type: DataTypes.STRING,
    allowNull: true
  },
  webhookUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  config: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  lastSyncStatus: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Status sinkronisasi terakhir: success, error, partial'
  },
  lastSyncTime: {
    type: DataTypes.DATE,
    allowNull: true
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'integrations',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  indexes: [
    {
      fields: ['tenantId']
    },
    {
      fields: ['type']
    },
    {
      fields: ['isActive']
    }
  ]
});

module.exports = Integration;
