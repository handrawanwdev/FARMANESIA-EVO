'use strict';

module.exports = (sequelize, DataTypes) => {
  const PriceGroup = sequelize.define('PriceGroup', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    marginPercentage: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
      field: 'margin_percentage'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    productCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'product_count'
    },
    tenantId: {
      type: DataTypes.STRING,
      field: 'tenant_id',
      defaultValue: 'default-tenant'
    },
    createdAt: {
      allowNull: false,
      type: DataTypes.DATE,
      field: 'created_at'
    },
    updatedAt: {
      allowNull: false,
      type: DataTypes.DATE,
      field: 'updated_at'
    }
  }, {
    tableName: 'price_groups',
    timestamps: true,
    underscored: true
  });

  PriceGroup.associate = function(models) {
    // Relasi dengan Products
    if (models.Product) {
      PriceGroup.hasMany(models.Product, { 
        foreignKey: 'priceGroupId',
        as: 'products'
      });
    }
  };

  return PriceGroup;
};
