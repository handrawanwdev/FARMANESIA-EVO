/**
 * Model untuk SyncLog
 * Berfungsi untuk menyimpan log sinkronisasi dengan sistem eksternal
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SyncLog = sequelize.define('SyncLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  integrationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'integrations',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Status sinkronisasi: success, error, partial'
  },
  details: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  syncTime: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  tableName: 'sync_logs',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  indexes: [
    {
      fields: ['integrationId']
    },
    {
      fields: ['syncTime']
    },
    {
      fields: ['tenantId']
    }
  ]
});

module.exports = SyncLog;
