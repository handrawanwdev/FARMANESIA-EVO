const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Supplier = sequelize.define('Supplier', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
      defaultValue: () => `S${Date.now().toString().slice(-3).padStart(3, '0')}`
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        len: [2, 20],
        isAlphanumeric: true
      }
    },
    contactPerson: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [8, 20]
      }
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    city: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 50]
      }
    },
    province: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 50]
      }
    },
    postalCode: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 10]
      }
    },
    taxId: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 30]
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active'
    },
    paymentTerms: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 50]
      }
    },
    bankName: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    bankAccount: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 50]
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        min: 1,
        max: 5
      }
    },
    categories: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: []
    },
    registrationDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      defaultValue: DataTypes.NOW
    },
    lastOrder: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    totalOrders: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    },
    totalSpent: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        min: 0
      }
    }
  }, {
    tableName: 'suppliers',
    timestamps: true,
    indexes: [
      {
        fields: ['code'],
        unique: true
      },
      {
        fields: ['name']
      },
      {
        fields: ['status']
      },
      {
        fields: ['city']
      },
      {
        fields: ['province']
      }
    ],
    hooks: {
      beforeCreate: (supplier) => {
        if (!supplier.id) {
          supplier.id = `S${Date.now().toString().slice(-3).padStart(3, '0')}`;
        }
        supplier.code = supplier.code.toUpperCase();
      },
      beforeUpdate: (supplier) => {
        if (supplier.code) {
          supplier.code = supplier.code.toUpperCase();
        }
      }
    }
  });

  // Associations
  Supplier.associate = (models) => {
    // Supplier has many purchase orders
    Supplier.hasMany(models.PurchaseOrder, {
      foreignKey: 'supplierId',
      as: 'purchaseOrders'
    });

    // Supplier has many pricelists
    Supplier.hasMany(models.Pricelist, {
      foreignKey: 'supplierId',
      as: 'pricelists'
    });

    // Supplier has many receive transactions
    Supplier.hasMany(models.ReceiveTransaction, {
      foreignKey: 'supplierId',
      as: 'receiveTransactions'
    });
  };

  return Supplier;
};
