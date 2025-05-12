'use strict';

module.exports = (sequelize, DataTypes) => {
  const DosageForm = sequelize.define('DosageForm', {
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
    tableName: 'dosage_forms',
    timestamps: true,
    underscored: true
  });

  DosageForm.associate = function(models) {
    // Relasi dengan Products
    if (models.Product) {
      DosageForm.hasMany(models.Product, { 
        foreignKey: 'dosageFormId',
        as: 'products'
      });
    }
  };

  return DosageForm;
};
