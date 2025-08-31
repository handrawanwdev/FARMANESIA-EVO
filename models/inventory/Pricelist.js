const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Pricelist = sequelize.define('Pricelist', {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
      defaultValue: () => `PL${Date.now().toString().slice(-3).padStart(3, '0')}`
    },
    supplierId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'suppliers',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 50]
      }
    },
    price: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    unit: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 20]
      }
    },
    minOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      validate: {
        min: 1
      }
    },
    validFrom: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    validTo: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        isAfterValidFrom(value) {
          if (value <= this.validFrom) {
            throw new Error('Valid to date must be after valid from date');
          }
        }
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'expired'),
      allowNull: false,
      defaultValue: 'active'
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'IDR',
      validate: {
        len: [3, 3],
        isUppercase: true
      }
    },
    discount: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 100
      }
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'pricelists',
    timestamps: true,
    indexes: [
      {
        fields: ['supplierId']
      },
      {
        fields: ['productId']
      },
      {
        fields: ['sku']
      },
      {
        fields: ['status']
      },
      {
        fields: ['validFrom', 'validTo']
      },
      {
        fields: ['supplierId', 'productId'],
        unique: true
      }
    ],
    hooks: {
      beforeCreate: (pricelist) => {
        if (!pricelist.id) {
          pricelist.id = `PL${Date.now().toString().slice(-3).padStart(3, '0')}`;
        }
        // Auto-expire if validTo is in the past
        if (pricelist.validTo < new Date()) {
          pricelist.status = 'expired';
        }
      },
      beforeUpdate: (pricelist) => {
        // Auto-expire if validTo is in the past
        if (pricelist.validTo < new Date() && pricelist.status === 'active') {
          pricelist.status = 'expired';
        }
      }
    }
  });

  // Associations
  Pricelist.associate = (models) => {
    // Pricelist belongs to supplier
    Pricelist.belongsTo(models.Supplier, {
      foreignKey: 'supplierId',
      as: 'supplier'
    });

    // Pricelist belongs to product
    Pricelist.belongsTo(models.Product, {
      foreignKey: 'productId',
      as: 'product'
    });
  };

  return Pricelist;
};
