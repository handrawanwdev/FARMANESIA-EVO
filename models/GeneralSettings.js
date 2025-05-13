// Sequelize model for GeneralSettings
const { DataTypes } = require('sequelize');
const db = require('./index');

const GeneralSettings = db.sequelize.define('GeneralSettings', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    allowNull: false
  },
  tenantId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  businessName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  logoUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false
  },
  website: {
    type: DataTypes.STRING,
    allowNull: true
  },
  taxId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  currency: {
    type: DataTypes.STRING,
    allowNull: false
  },
  language: {
    type: DataTypes.STRING,
    allowNull: false
  },
  timezone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  theme: {
    type: DataTypes.JSONB,
    allowNull: true
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'general_settings',
  timestamps: false
});

module.exports = GeneralSettings;
