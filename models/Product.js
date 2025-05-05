'use strict';

module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define('Product', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    sku: {
      type: DataTypes.STRING,
      unique: true
    },
    description: {
      type: DataTypes.TEXT
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    unit: {
      type: DataTypes.STRING
    },
    image: {
      type: DataTypes.STRING
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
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
    tableName: 'products',
    timestamps: true,
    indexes: [
      {
        fields: ['category']
      },
      {
        fields: ['name']
      },
      {
        fields: ['sku'],
        unique: true,
        where: {
          sku: { [sequelize.Op.ne]: null }
        }
      }
    ]
  });

  Product.associate = (models) => {
    // Relasi dengan TransactionItem
    Product.hasMany(models.TransactionItem, {
      foreignKey: 'productId',
      as: 'transactionItems'
    });
  };

  return Product;
};
