'use strict';

module.exports = (sequelize, DataTypes) => {
  const InventoryOpnameItem = sequelize.define('InventoryOpnameItem', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    opnameId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'inventory_opnames',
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
    batchId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'inventory_batches',
        key: 'id'
      }
    },
    systemQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    actualQuantity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    difference: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'PENDING' // PENDING, CHECKED, ADJUSTED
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
    tableName: 'inventory_opname_items',
    timestamps: true
  });

  InventoryOpnameItem.associate = function(models) {
    InventoryOpnameItem.belongsTo(models.InventoryOpname, { foreignKey: 'opnameId' });
    InventoryOpnameItem.belongsTo(models.Product, { foreignKey: 'productId' });
    InventoryOpnameItem.belongsTo(models.InventoryBatch, { foreignKey: 'batchId' });
  };

  return InventoryOpnameItem;
};
