'use strict';

module.exports = (sequelize, DataTypes) => {
  const PurchaseReceipt = sequelize.define('PurchaseReceipt', {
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
    receipt_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    purchase_order_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'purchase_orders',
        key: 'id'
      }
    },
    supplier_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'suppliers',
        key: 'id'
      }
    },
    receipt_date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    delivery_note_number: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    invoice_number: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('draft', 'received', 'quality_check', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'draft'
    },
    total_items: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    total_quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    total_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    quality_notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    received_by: {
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
    }
  }, {
    tableName: 'purchase_receipts',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['tenant_id']
      },
      {
        fields: ['receipt_number'],
        unique: true
      },
      {
        fields: ['purchase_order_id']
      },
      {
        fields: ['supplier_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['receipt_date']
      },
      {
        fields: ['tenant_id', 'status']
      }
    ]
  });

  PurchaseReceipt.associate = function(models) {
    // Belongs to Tenant
    PurchaseReceipt.belongsTo(models.Tenant, {
      foreignKey: 'tenant_id',
      as: 'tenant'
    });

    // Belongs to Purchase Order
    PurchaseReceipt.belongsTo(models.PurchaseOrder, {
      foreignKey: 'purchase_order_id',
      as: 'purchaseOrder'
    });

    // Belongs to Supplier
    PurchaseReceipt.belongsTo(models.Supplier, {
      foreignKey: 'supplier_id',
      as: 'supplier'
    });

    // Belongs to User (receiver)
    PurchaseReceipt.belongsTo(models.User, {
      foreignKey: 'received_by',
      as: 'receiver'
    });

    // Belongs to User (approver)
    PurchaseReceipt.belongsTo(models.User, {
      foreignKey: 'approved_by',
      as: 'approver'
    });

    // Has many Purchase Receipt Items
    PurchaseReceipt.hasMany(models.PurchaseReceiptItem, {
      foreignKey: 'purchase_receipt_id',
      as: 'items'
    });
  };

  return PurchaseReceipt;
};
