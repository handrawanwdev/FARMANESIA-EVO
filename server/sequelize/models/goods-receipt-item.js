'use strict';

module.exports = (sequelize, DataTypes) => {
  const GoodsReceiptItem = sequelize.define('GoodsReceiptItem', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    goodsReceiptId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'goods_receipts',
        key: 'id'
      }
    },
    purchaseOrderItemId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'purchase_order_items',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    productName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    receivedQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    rejectedQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    unit: {
      type: DataTypes.STRING,
      allowNull: true
    },
    unitCost: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    batchNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    locationId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'inventory_locations',
        key: 'id'
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'RECEIVED' // RECEIVED, VERIFIED, REJECTED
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
    tableName: 'goods_receipt_items',
    timestamps: true
  });

  GoodsReceiptItem.associate = function(models) {
    GoodsReceiptItem.belongsTo(models.GoodsReceipt, { foreignKey: 'goodsReceiptId' });
    GoodsReceiptItem.belongsTo(models.PurchaseOrderItem, { foreignKey: 'purchaseOrderItemId' });
    GoodsReceiptItem.belongsTo(models.Product, { foreignKey: 'productId' });
    
    // Conditional association if inventory_locations exists
    if (models.InventoryLocation) {
      GoodsReceiptItem.belongsTo(models.InventoryLocation, { foreignKey: 'locationId' });
    }
  };

  return GoodsReceiptItem;
};
