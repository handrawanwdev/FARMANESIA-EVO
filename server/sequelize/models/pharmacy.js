'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Pharmacy extends Model {
    static associate(models) {
      // Define associations
      Pharmacy.hasOne(models.PharmacyCreditRating, {
        foreignKey: 'pharmacyId',
        as: 'creditRating'
      });
      
      Pharmacy.belongsTo(models.User, {
        foreignKey: 'ownerId',
        as: 'owner'
      });
      
      Pharmacy.hasMany(models.Product, {
        foreignKey: 'pharmacyId',
        as: 'products'
      });
      
      Pharmacy.hasMany(models.Transaction, {
        foreignKey: 'pharmacyId',
        as: 'transactions'
      });
      
      Pharmacy.hasMany(models.PurchaseOrder, {
        foreignKey: 'pharmacyId',
        as: 'purchaseOrders'
      });
    }
  }
  
  Pharmacy.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('pusat', 'cabang', 'franchise', 'mitra'),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('active', 'pending', 'suspended', 'inactive'),
      allowNull: false,
      defaultValue: 'active'
    },
    ownerId: {
      type: DataTypes.UUID,
      allowNull: true
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    contactPerson: {
      type: DataTypes.STRING,
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true
    },
    joinDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    lastActive: {
      type: DataTypes.DATE,
      allowNull: true
    },
    subscriptionPlan: {
      type: DataTypes.STRING,
      allowNull: true
    },
    subscriptionStatus: {
      type: DataTypes.ENUM('active', 'expired', 'cancelled', 'trial'),
      allowNull: true
    },
    subscriptionExpiry: {
      type: DataTypes.DATE,
      allowNull: true
    },
    // Financial metrics for credit assessment
    monthlyRevenue: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true
    },
    profitMargin: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    inventoryTurnover: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    totalAssets: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true
    },
    totalLiabilities: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true
    },
    cashFlow: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true
    },
    businessAge: {
      type: DataTypes.FLOAT, // In years
      allowNull: true
    },
    paymentHistoryScore: {
      type: DataTypes.FLOAT, // 0-100 scale
      allowNull: true
    },
    hasDefaulted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    sequelize,
    modelName: 'Pharmacy',
    tableName: 'pharmacies',
    timestamps: true
  });
  
  return Pharmacy;
};
