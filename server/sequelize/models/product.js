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
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    price: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    costPrice: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    barcode: {
      type: DataTypes.STRING,
      allowNull: true
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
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
    },
    shelfPositionId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'shelf_position_id'
    }
  }, {
    tableName: 'products',
    timestamps: true
  });

  Product.associate = function(models) {
    Product.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    Product.hasMany(models.TransactionItem, { foreignKey: 'productId' });
    
    // Asosiasi dengan model ShelfPosition
    if (models.ShelfPosition) {
      Product.belongsTo(models.ShelfPosition, { 
        foreignKey: 'shelfPositionId', 
        as: 'shelfPosition',
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE'
      });
    }
  };

  return Product;
};
