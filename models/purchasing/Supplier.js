'use strict';

module.exports = (sequelize, DataTypes) => {
  const Supplier = sequelize.define('Supplier', {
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
    supplier_code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    company_name: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    contact_person: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    mobile: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    fax: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    website: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    postal_code: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'Indonesia'
    },
    tax_id: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    bank_name: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    bank_account_number: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    bank_account_name: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    payment_terms: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: 'Net 30'
    },
    credit_limit: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      defaultValue: 0.00
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'IDR'
    },
    lead_time_days: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 7
    },
    minimum_order_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    discount_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'suspended', 'blacklisted'),
      allowNull: false,
      defaultValue: 'active'
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      allowNull: true,
      validate: {
        min: 0.00,
        max: 5.00
      }
    },
    notes: {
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
    last_order_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    total_orders: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    total_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    }
  }, {
    tableName: 'suppliers',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        fields: ['tenant_id']
      },
      {
        fields: ['supplier_code'],
        unique: true
      },
      {
        fields: ['name']
      },
      {
        fields: ['status']
      },
      {
        fields: ['email']
      },
      {
        fields: ['tenant_id', 'status']
      },
      {
        fields: ['tenant_id', 'name']
      }
    ]
  });

  Supplier.associate = function(models) {
    // Belongs to Tenant
    Supplier.belongsTo(models.Tenant, {
      foreignKey: 'tenant_id',
      as: 'tenant'
    });

    // Belongs to User (creator)
    Supplier.belongsTo(models.User, {
      foreignKey: 'created_by',
      as: 'creator'
    });

    // Has many Purchase Orders
    Supplier.hasMany(models.PurchaseOrder, {
      foreignKey: 'supplier_id',
      as: 'purchaseOrders'
    });

    // Has many Supplier Products
    Supplier.hasMany(models.SupplierProduct, {
      foreignKey: 'supplier_id',
      as: 'supplierProducts'
    });

    // Has many Supplier Contacts
    Supplier.hasMany(models.SupplierContact, {
      foreignKey: 'supplier_id',
      as: 'contacts'
    });
  };

  return Supplier;
};
