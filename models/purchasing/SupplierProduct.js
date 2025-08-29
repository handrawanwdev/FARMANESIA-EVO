'use strict';

module.exports = (sequelize, DataTypes) => {
  const SupplierProduct = sequelize.define('SupplierProduct', {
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
    supplier_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'suppliers',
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
    supplier_product_code: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    supplier_product_name: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    unit_cost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'IDR'
    },
    minimum_order_quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 1.00
    },
    lead_time_days: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 7
    },
    discount_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    is_preferred: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    last_order_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    last_unit_cost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true
    },
    total_orders: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    total_quantity: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'supplier_products',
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
        fields: ['product_id']
      },
      {
        fields: ['supplier_id', 'product_id'],
        unique: true
      },
      {
        fields: ['is_preferred']
      },
      {
        fields: ['is_active']
      }
    ]
  });

  SupplierProduct.associate = function(models) {
    // Belongs to Tenant
    SupplierProduct.belongsTo(models.Tenant, {
      foreignKey: 'tenant_id',
      as: 'tenant'
    });

    // Belongs to Supplier
    SupplierProduct.belongsTo(models.Supplier, {
      foreignKey: 'supplier_id',
      as: 'supplier'
    });

    // Belongs to Product
    SupplierProduct.belongsTo(models.Product, {
      foreignKey: 'product_id',
      as: 'product'
    });
  };

  return SupplierProduct;
};
