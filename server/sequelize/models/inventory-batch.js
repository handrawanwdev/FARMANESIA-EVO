'use strict';

module.exports = (sequelize, DataTypes) => {
  const InventoryBatch = sequelize.define('InventoryBatch', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    batchNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    initialQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    purchaseDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    purchasePrice: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    sellingPrice: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'ACTIVE'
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
    tableName: 'inventory_batches',
    timestamps: true
  });

  InventoryBatch.associate = function(models) {
    InventoryBatch.belongsTo(models.Product, { foreignKey: 'productId' });
    InventoryBatch.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    InventoryBatch.hasMany(models.InventoryTransaction, { foreignKey: 'batchId' });
  };

  return InventoryBatch;
};
