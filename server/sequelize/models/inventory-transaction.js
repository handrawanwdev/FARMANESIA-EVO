'use strict';

module.exports = (sequelize, DataTypes) => {
  const InventoryTransaction = sequelize.define('InventoryTransaction', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      // STOCK_IN, STOCK_OUT, ADJUSTMENT, EXPIRY, TRANSFER
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    referenceNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    referenceType: {
      type: DataTypes.STRING,
      allowNull: true
      // PURCHASE, SALE, ADJUSTMENT, EXPIRY, TRANSFER
    },
    batchId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'inventory_batches',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'tenants',
        key: 'id'
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'inventory_transactions',
    timestamps: true
  });

  InventoryTransaction.associate = function(models) {
    InventoryTransaction.belongsTo(models.InventoryBatch, { foreignKey: 'batchId' });
    InventoryTransaction.belongsTo(models.Product, { foreignKey: 'productId' });
    InventoryTransaction.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
  };

  return InventoryTransaction;
};
