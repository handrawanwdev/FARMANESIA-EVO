'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Approval extends Model {
    static associate(models) {
      Approval.belongsTo(models.User, {
        foreignKey: 'submittedById',
        as: 'submitter'
      });
      
      Approval.belongsTo(models.User, {
        foreignKey: 'approvedById',
        as: 'approver'
      });
    }
  }
  
  Approval.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        const prefix = 'APV';
        return `${prefix}-${year}${month}${day}-${random}`;
      }
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Type of approval (e.g., stock_opname, purchase_order)'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Name/title of the approval request'
    },
    submittedBy: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Name of person who submitted the approval request'
    },
    submittedById: {
      type: DataTypes.STRING,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'ID of user who submitted the approval request'
    },
    submitterRole: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Role of the person who submitted the approval request'
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    approvedBy: {
      type: DataTypes.STRING,
      comment: 'Name of person who approved/rejected the request'
    },
    approvedById: {
      type: DataTypes.STRING,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'ID of user who approved/rejected the request'
    },
    approvedAt: {
      type: DataTypes.DATE,
      comment: 'Timestamp when the request was approved/rejected'
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending'
    },
    statusColor: {
      type: DataTypes.STRING,
      defaultValue: '#f97316', // Orange for pending
      comment: 'Color code for the status (for UI display)'
    },
    urgency: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      defaultValue: 'medium'
    },
    urgencyColor: {
      type: DataTypes.STRING,
      defaultValue: '#f97316', // Orange for medium urgency
      comment: 'Color code for the urgency (for UI display)'
    },
    notes: {
      type: DataTypes.TEXT,
      comment: 'Additional notes or instructions'
    },
    summary: {
      type: DataTypes.STRING,
      comment: 'Brief summary of the approval request contents'
    },
    relatedDataId: {
      type: DataTypes.STRING,
      comment: 'ID of related data record (e.g., purchase order ID)'
    },
    relatedDataType: {
      type: DataTypes.STRING,
      comment: 'Type of related data (e.g., purchase_order, return)'
    },
    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {},
      comment: 'Additional structured metadata related to the approval'
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Approval',
    tableName: 'approvals',
    timestamps: true,
    paranoid: true // Enable soft deletion
  });
  
  return Approval;
};
