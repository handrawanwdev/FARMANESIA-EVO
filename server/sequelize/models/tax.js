'use strict';

module.exports = (sequelize, DataTypes) => {
  const Tax = sequelize.define('Tax', {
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
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    code: {
      type: DataTypes.STRING,
      allowNull: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    type: {
      type: DataTypes.ENUM('INCOME', 'SALES', 'PAYROLL', 'PROPERTY', 'OTHER'),
      allowNull: false,
      defaultValue: 'SALES'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    isDefault: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    isIncludedInPrice: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    calculationMethod: {
      type: DataTypes.ENUM('PERCENTAGE', 'FIXED'),
      allowNull: false,
      defaultValue: 'PERCENTAGE'
    },
    appliesTo: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: []
    },
    exemptions: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: []
    },
    metadata: {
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
    tableName: 'taxes',
    timestamps: true
  });

  Tax.associate = (models) => {
    // Relasi dengan tenant
    Tax.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });

    // Relasi dengan user sebagai creator
    Tax.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'createdByUser'
    });

    // Relasi dengan user sebagai updater
    Tax.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updatedByUser'
    });
  };

  return Tax;
};
