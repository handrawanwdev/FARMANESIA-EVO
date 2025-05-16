'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class FinancialTransfer extends Model {
    static associate(models) {
      FinancialTransfer.belongsTo(models.User, {
        foreignKey: 'createdBy',
        as: 'creator'
      });
      FinancialTransfer.belongsTo(models.User, {
        foreignKey: 'approvedBy',
        as: 'approver'
      });
    }
  }
  
  FinancialTransfer.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `ft_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 9)}`,
    },
    transferDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    fromAccount: {
      type: DataTypes.STRING,
      allowNull: false
    },
    toAccount: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    referenceNumber: {
      type: DataTypes.STRING
    },
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'failed', 'cancelled'),
      defaultValue: 'pending'
    },
    attachmentUrl: {
      type: DataTypes.STRING
    },
    notes: {
      type: DataTypes.TEXT
    },
    createdBy: {
      type: DataTypes.STRING,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approvedBy: {
      type: DataTypes.STRING,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    approvedAt: {
      type: DataTypes.DATE
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'FinancialTransfer',
    tableName: 'financial_transfers',
    timestamps: true,
    paranoid: true
  });
  
  return FinancialTransfer;
};
