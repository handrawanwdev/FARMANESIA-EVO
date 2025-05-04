'use strict';

module.exports = (sequelize, DataTypes) => {
  const GoodsReceipt = sequelize.define('GoodsReceipt', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    receiptNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    receiptDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    purchaseOrderId: {
      type: DataTypes.UUID,
      allowNull: true, // Can be null for direct receipts without PO
      references: {
        model: 'purchase_orders',
        key: 'id'
      }
    },
    supplierId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'suppliers',
        key: 'id'
      }
    },
    deliveryNoteNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    invoiceNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'RECEIVED' // RECEIVED, VERIFIED, CANCELLED
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    receivedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    verifiedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true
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
    tableName: 'goods_receipts',
    timestamps: true
  });

  GoodsReceipt.associate = function(models) {
    GoodsReceipt.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    GoodsReceipt.belongsTo(models.Supplier, { foreignKey: 'supplierId' });
    GoodsReceipt.belongsTo(models.PurchaseOrder, { foreignKey: 'purchaseOrderId' });
    GoodsReceipt.belongsTo(models.User, { foreignKey: 'receivedBy', as: 'receiver' });
    GoodsReceipt.belongsTo(models.User, { foreignKey: 'verifiedBy', as: 'verifier' });
    GoodsReceipt.hasMany(models.GoodsReceiptItem, { foreignKey: 'goodsReceiptId', as: 'items' });
  };

  return GoodsReceipt;
};
