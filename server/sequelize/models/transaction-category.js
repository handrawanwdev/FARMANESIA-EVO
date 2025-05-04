'use strict';

module.exports = (sequelize, DataTypes) => {
  const TransactionCategory = sequelize.define('TransactionCategory', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true, // Bisa null untuk kategori sistem
      references: {
        model: 'tenants',
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('INCOME', 'EXPENSE', 'BOTH'),
      allowNull: false,
      defaultValue: 'BOTH'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    color: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '#f97316' // Default warna oranye
    },
    icon: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'tag'
    },
    isSystem: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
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
    tableName: 'transaction_categories',
    timestamps: true
  });

  TransactionCategory.associate = (models) => {
    // Relasi dengan tenant
    TransactionCategory.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });

    // Relasi dengan user sebagai creator
    TransactionCategory.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'createdByUser'
    });

    // Relasi dengan user sebagai updater
    TransactionCategory.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updatedByUser'
    });

    // Relasi dengan transaksi
    TransactionCategory.hasMany(models.Transaction, {
      foreignKey: 'categoryId',
      as: 'transactions'
    });
  };

  return TransactionCategory;
};
