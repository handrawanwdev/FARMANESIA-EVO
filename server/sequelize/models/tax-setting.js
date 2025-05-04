'use strict';

module.exports = (sequelize, DataTypes) => {
  const TaxSetting = sequelize.define('TaxSetting', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'tenants',
        key: 'id'
      }
    },
    taxIdentificationNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    taxAuthorityName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    taxPeriod: {
      type: DataTypes.ENUM('MONTHLY', 'QUARTERLY', 'YEARLY'),
      allowNull: false,
      defaultValue: 'MONTHLY'
    },
    enableTaxCalculation: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    defaultTaxId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'taxes',
        key: 'id'
      }
    },
    config: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {}
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    updatedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'tax_settings',
    timestamps: true
  });

  TaxSetting.associate = (models) => {
    // Relasi dengan tenant
    TaxSetting.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });

    // Relasi dengan default tax
    TaxSetting.belongsTo(models.Tax, {
      foreignKey: 'defaultTaxId',
      as: 'defaultTax'
    });

    // Relasi dengan user sebagai creator
    TaxSetting.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'createdByUser'
    });

    // Relasi dengan user sebagai updater
    TaxSetting.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updatedByUser'
    });
  };

  return TaxSetting;
};
