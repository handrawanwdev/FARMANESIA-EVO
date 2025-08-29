'use strict';

module.exports = (sequelize, DataTypes) => {
  const PurchaseOrderItem = sequelize.define('PurchaseOrderItem', {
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
    purchase_order_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'purchase_orders',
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
    product_name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    product_code: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    unit_of_measure: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pcs'
    },
    quantity_ordered: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    quantity_received: {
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
    discount_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    discount_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    tax_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    tax_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    line_total: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('pending', 'partial_received', 'received', 'cancelled'),
      allowNull: false,
      defaultValue: 'pending'
    }
  }, {
    tableName: 'purchase_order_items',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['tenant_id']
      },
      {
        fields: ['purchase_order_id']
      },
      {
        fields: ['product_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['tenant_id', 'purchase_order_id']
      }
    ]
  });

  PurchaseOrderItem.associate = function(models) {
    // Belongs to Tenant
    PurchaseOrderItem.belongsTo(models.Tenant, {
      foreignKey: 'tenant_id',
      as: 'tenant'
    });

    // Belongs to Purchase Order
    PurchaseOrderItem.belongsTo(models.PurchaseOrder, {
      foreignKey: 'purchase_order_id',
      as: 'purchaseOrder'
    });

    // Belongs to Product
    PurchaseOrderItem.belongsTo(models.Product, {
      foreignKey: 'product_id',
      as: 'product'
    });

    // Has many Purchase Receipt Items
    PurchaseOrderItem.hasMany(models.PurchaseReceiptItem, {
      foreignKey: 'purchase_order_item_id',
      as: 'receiptItems'
    });
  };

  return PurchaseOrderItem;
};
