'use strict';

module.exports = (sequelize, DataTypes) => {
  const PurchaseOrder = sequelize.define('PurchaseOrder', {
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
    po_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    supplier_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'suppliers',
        key: 'id'
      }
    },
    order_date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    expected_delivery_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    actual_delivery_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('draft', 'pending', 'approved', 'sent', 'partial_received', 'received', 'cancelled'),
      allowNull: false,
      defaultValue: 'draft'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      allowNull: false,
      defaultValue: 'medium'
    },
    subtotal: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    tax_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    discount_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    shipping_cost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    total_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'IDR'
    },
    payment_terms: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    delivery_terms: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    internal_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    created_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approved_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approved_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    cancelled_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    cancelled_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    cancellation_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'purchase_orders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['tenant_id']
      },
      {
        fields: ['supplier_id']
      },
      {
        fields: ['po_number'],
        unique: true
      },
      {
        fields: ['status']
      },
      {
        fields: ['order_date']
      },
      {
        fields: ['created_by']
      },
      {
        fields: ['tenant_id', 'status']
      },
      {
        fields: ['tenant_id', 'order_date']
      }
    ]
  });

  PurchaseOrder.associate = function(models) {
    // Belongs to Tenant
    PurchaseOrder.belongsTo(models.Tenant, {
      foreignKey: 'tenant_id',
      as: 'tenant'
    });

    // Belongs to Supplier
    PurchaseOrder.belongsTo(models.Supplier, {
      foreignKey: 'supplier_id',
      as: 'supplier'
    });

    // Belongs to User (creator)
    PurchaseOrder.belongsTo(models.User, {
      foreignKey: 'created_by',
      as: 'creator'
    });

    // Belongs to User (approver)
    PurchaseOrder.belongsTo(models.User, {
      foreignKey: 'approved_by',
      as: 'approver'
    });

    // Has many Purchase Order Items
    PurchaseOrder.hasMany(models.PurchaseOrderItem, {
      foreignKey: 'purchase_order_id',
      as: 'items'
    });

    // Has many Purchase Receipts
    PurchaseOrder.hasMany(models.PurchaseReceipt, {
      foreignKey: 'purchase_order_id',
      as: 'receipts'
    });

    // Has many Purchase Order Status History
    PurchaseOrder.hasMany(models.PurchaseOrderStatusHistory, {
      foreignKey: 'purchase_order_id',
      as: 'statusHistory'
    });
  };

  return PurchaseOrder;
};
