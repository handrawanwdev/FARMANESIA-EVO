'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PharmacyCreditRating extends Model {
    static associate(models) {
      // Define associations
      PharmacyCreditRating.belongsTo(models.Pharmacy, {
        foreignKey: 'pharmacyId',
        as: 'pharmacy'
      });
      
      PharmacyCreditRating.hasMany(models.CreditRatingHistory, {
        foreignKey: 'creditRatingId',
        as: 'history'
      });
      
      PharmacyCreditRating.hasMany(models.CreditMetric, {
        foreignKey: 'creditRatingId',
        as: 'metrics'
      });
    }
  }
  
  PharmacyCreditRating.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    pharmacyId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    overallScore: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    grade: {
      type: DataTypes.STRING(2),
      allowNull: false
    },
    riskLevel: {
      type: DataTypes.ENUM('Low', 'Medium', 'High'),
      allowNull: false
    },
    maxLoanAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false
    },
    interestRateMin: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    interestRateMax: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    recommendation: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    lastUpdated: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    nextReviewDate: {
      type: DataTypes.DATE,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('active', 'pending_review', 'suspended'),
      allowNull: false,
      defaultValue: 'active'
    }
  }, {
    sequelize,
    modelName: 'PharmacyCreditRating',
    tableName: 'pharmacy_credit_ratings',
    timestamps: true
  });
  
  return PharmacyCreditRating;
};
