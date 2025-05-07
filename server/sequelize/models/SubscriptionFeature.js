'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SubscriptionFeature extends Model {
    static associate(models) {
      // define association here
      SubscriptionFeature.belongsTo(models.SubscriptionPackage, {
        foreignKey: 'subscriptionPackageId',
        as: 'package',
      });
      
      SubscriptionFeature.belongsTo(models.Module, {
        foreignKey: 'moduleId',
        as: 'module',
      });
    }
  }
  
  SubscriptionFeature.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    subscriptionPackageId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'SubscriptionPackages',
        key: 'id',
      },
    },
    moduleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Modules',
        key: 'id',
      },
    },
    included: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  }, {
    sequelize,
    modelName: 'SubscriptionFeature',
  });
  
  return SubscriptionFeature;
};
