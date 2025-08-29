'use strict';

module.exports = (sequelize, DataTypes) => {
  const PurchaseReceiptItem = sequelize.define('PurchaseReceiptItem', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    tenant_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'tenants',
        key: 'id'
      }
    },
    purchase_receipt_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'purchase_receipts',
        key: 'id'
      }
    },
    purchase_order_item_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'purchase_order_items',
        key: 'id'
      }
    },
    product_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    batch_number: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    expiry_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    quantity_ordered: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    quantity_received: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    quantity_accepted: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    quantity_rejected: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    unit_cost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false
    },
    total_cost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false
    },
    quality_status: {
      type: DataTypes.ENUM('pending', 'passed', 'failed', 'conditional'),
      allowNull: false,
      defaultValue: 'pending'
    },
    quality_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    storage_location: {
      type: DataTypes.STRING(100),
      allowNull: true
    }
  }, {
    tableName: 'purchase_receipt_items',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['tenant_id']
      },
      {
        fields: ['purchase_receipt_id']
      },
      {
        fields: ['purchase_order_item_id']
      },
      {
        fields: ['product_id']
      },
      {
        fields: ['batch_number']
      },
      {
        fields: ['expiry_date']
      },
      {
        fields: ['quality_status']
      }
    ]
  });

  PurchaseReceiptItem.associate = function(models) {
    // Belongs to Tenant
    PurchaseReceiptItem.belongsTo(models.Tenant, {
      foreignKey: 'tenant_id',
      as: 'tenant'
    });

    // Belongs to Purchase Receipt
    PurchaseReceiptItem.belongsTo(models.PurchaseReceipt, {
      foreignKey: 'purchase_receipt_id',
      as: 'purchaseReceipt'
    });

    // Belongs to Purchase Order Item
    PurchaseReceiptItem.belongsTo(models.PurchaseOrderItem, {
      foreignKey: 'purchase_order_item_id',
      as: 'purchaseOrderItem'
    });

    // Belongs to Product
    PurchaseReceiptItem.belongsTo(models.Product, {
      foreignKey: 'product_id',
      as: 'product'
    });
  };

  return PurchaseReceiptItem;
};
