'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class PrescriptionItem extends Model {
    static associate(models) {
      PrescriptionItem.belongsTo(models.Prescription, {
        foreignKey: 'prescriptionId',
        as: 'prescription'
      });
      PrescriptionItem.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product'
      });
    }
  }
  
  PrescriptionItem.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `rxitem_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 9)}`,
    },
    prescriptionId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'prescriptions',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.STRING,
      references: {
        model: 'products',
        key: 'id'
      }
    },
    medicationName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    dosage: {
      type: DataTypes.STRING
    },
    frequency: {
      type: DataTypes.STRING
    },
    duration: {
      type: DataTypes.STRING
    },
    route: {
      type: DataTypes.STRING
    },
    instructions: {
      type: DataTypes.TEXT
    },
    quantity: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    unit: {
      type: DataTypes.STRING
    },
    isFilled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    filledQuantity: {
      type: DataTypes.FLOAT,
      defaultValue: 0
    },
    filledDate: {
      type: DataTypes.DATE
    },
    filledBy: {
      type: DataTypes.STRING,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    notes: {
      type: DataTypes.TEXT
    },
    price: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'PrescriptionItem',
    tableName: 'prescription_items',
    timestamps: true,
    paranoid: true
  });
  
  return PrescriptionItem;
};
