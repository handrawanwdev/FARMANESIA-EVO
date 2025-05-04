'use strict';

module.exports = (sequelize, DataTypes) => {
  const PurchaseOrder = sequelize.define('PurchaseOrder', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    poNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    orderDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    deliveryDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'DRAFT' // DRAFT, ORDERED, RECEIVED, CANCELLED, PARTIALLY_RECEIVED
    },
    subtotal: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    discount: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    tax: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    shipping: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    total: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    paymentStatus: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'UNPAID' // UNPAID, PARTIALLY_PAID, PAID
    },
    paymentDueDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    paymentTerms: {
      type: DataTypes.INTEGER, // days
      allowNull: true
    },
    attachments: {
      type: DataTypes.JSON,
      allowNull: true
    },
    supplierId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'suppliers',
        key: 'id'
      }
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approvedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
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
    tableName: 'purchase_orders',
    timestamps: true
  });

  PurchaseOrder.associate = function(models) {
    PurchaseOrder.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    PurchaseOrder.belongsTo(models.Supplier, { foreignKey: 'supplierId' });
    PurchaseOrder.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    PurchaseOrder.belongsTo(models.User, { foreignKey: 'approvedBy', as: 'approver' });
    PurchaseOrder.hasMany(models.PurchaseOrderItem, { foreignKey: 'purchaseOrderId', as: 'items' });
    PurchaseOrder.hasMany(models.GoodsReceipt, { foreignKey: 'purchaseOrderId' });
  };

  return PurchaseOrder;
};
