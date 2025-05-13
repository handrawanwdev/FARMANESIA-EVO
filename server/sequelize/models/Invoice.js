'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Invoice extends Model {
    static associate(models) {
      // define association here
      Invoice.belongsTo(models.Partner, {
        foreignKey: 'partnerId',
        as: 'partner',
      });
      
      Invoice.belongsTo(models.SubscriptionPackage, {
        foreignKey: 'subscriptionPackageId',
        as: 'package',
      });
    }
  }
  
  Invoice.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    invoiceNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    partnerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Partners',
        key: 'id',
      },
    },
    subscriptionPackageId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'SubscriptionPackages',
        key: 'id',
      },
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('paid', 'pending', 'overdue', 'canceled'),
      allowNull: false,
      defaultValue: 'pending',
    },
    issueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    paidDate: {
      type: DataTypes.DATEONLY,
    },
    paymentMethod: {
      type: DataTypes.STRING,
    },
    period: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    periodStart: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    periodEnd: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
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
    modelName: 'Invoice',
    hooks: {
      beforeCreate: (invoice) => {
        if (!invoice.invoiceNumber) {
          // Generate invoice number format: INV-YYYYMMDD-XXXX
          const today = new Date();
          const year = today.getFullYear();
          const month = String(today.getMonth() + 1).padStart(2, '0');
          const day = String(today.getDate()).padStart(2, '0');
          
          // Random 4 digit number for uniqueness
          const random = Math.floor(1000 + Math.random() * 9000);
          
          invoice.invoiceNumber = `INV-${year}${month}${day}-${random}`;
        }
      }
    }
  });
  
  return Invoice;
};
