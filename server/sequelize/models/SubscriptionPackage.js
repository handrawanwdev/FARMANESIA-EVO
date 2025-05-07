'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SubscriptionPackage extends Model {
    static associate(models) {
      // define association here
      SubscriptionPackage.hasMany(models.SubscriptionFeature, {
        foreignKey: 'subscriptionPackageId',
        as: 'features',
      });
      
      // Integration with other modules
      SubscriptionPackage.hasMany(models.Pharmacy, {
        foreignKey: 'subscriptionPackageId',
        as: 'pharmacies',
      });
      
      // Link to finance module invoices
      SubscriptionPackage.hasMany(models.Invoice, {
        foreignKey: 'subscriptionPackageId',
        as: 'invoices',
      });
    }
  }
  
  SubscriptionPackage.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    billingCycle: {
      type: DataTypes.ENUM('monthly', 'quarterly', 'annual'),
      defaultValue: 'monthly',
      allowNull: false,
    },
    isPopular: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    maxUsers: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    maxBranches: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    creditScoreThreshold: {
      type: DataTypes.INTEGER,
      defaultValue: 0, // Integration with credit scoring system
    },
    trialDays: {
      type: DataTypes.INTEGER,
      defaultValue: 14,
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
    modelName: 'SubscriptionPackage',
  });
  
  return SubscriptionPackage;
};
