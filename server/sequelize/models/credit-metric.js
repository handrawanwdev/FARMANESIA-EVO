'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class CreditMetric extends Model {
    static associate(models) {
      // Define associations
      CreditMetric.belongsTo(models.PharmacyCreditRating, {
        foreignKey: 'creditRatingId',
        as: 'creditRating'
      });
    }
  }
  
  CreditMetric.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    creditRatingId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    value: {
      type: DataTypes.STRING,
      allowNull: false
    },
    numericValue: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    weight: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    score: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    maxScore: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    trend: {
      type: DataTypes.ENUM('up', 'down', 'stable'),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('excellent', 'good', 'fair', 'poor', 'critical'),
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'CreditMetric',
    tableName: 'credit_metrics',
    timestamps: true
  });
  
  return CreditMetric;
};
