'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class CreditRatingHistory extends Model {
    static associate(models) {
      // Define associations
      CreditRatingHistory.belongsTo(models.PharmacyCreditRating, {
        foreignKey: 'creditRatingId',
        as: 'creditRating'
      });
    }
  }
  
  CreditRatingHistory.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    creditRatingId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    score: {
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
    reason: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'CreditRatingHistory',
    tableName: 'credit_rating_history',
    timestamps: true
  });
  
  return CreditRatingHistory;
};
