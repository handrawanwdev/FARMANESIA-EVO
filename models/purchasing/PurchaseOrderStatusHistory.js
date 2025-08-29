'use strict';

module.exports = (sequelize, DataTypes) => {
  const PurchaseOrderStatusHistory = sequelize.define('PurchaseOrderStatusHistory', {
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
    from_status: {
      type: DataTypes.ENUM('draft', 'pending', 'approved', 'sent', 'partial_received', 'received', 'cancelled'),
      allowNull: true
    },
    to_status: {
      type: DataTypes.ENUM('draft', 'pending', 'approved', 'sent', 'partial_received', 'received', 'cancelled'),
      allowNull: false
    },
    changed_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    change_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'purchase_order_status_history',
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
        fields: ['to_status']
      },
      {
        fields: ['changed_by']
      },
      {
        fields: ['created_at']
      }
    ]
  });

  PurchaseOrderStatusHistory.associate = function(models) {
    // Belongs to Tenant
    PurchaseOrderStatusHistory.belongsTo(models.Tenant, {
      foreignKey: 'tenant_id',
      as: 'tenant'
    });

    // Belongs to Purchase Order
    PurchaseOrderStatusHistory.belongsTo(models.PurchaseOrder, {
      foreignKey: 'purchase_order_id',
      as: 'purchaseOrder'
    });

    // Belongs to User
    PurchaseOrderStatusHistory.belongsTo(models.User, {
      foreignKey: 'changed_by',
      as: 'changedBy'
    });
  };

  return PurchaseOrderStatusHistory;
};
