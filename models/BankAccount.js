'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class BankAccount extends Model {
    static associate(models) {
      // Definisikan relasi dengan model lain
      BankAccount.belongsTo(models.Partner, {
        foreignKey: 'partnerId',
        as: 'partner'
      });
      
      // Relasi dengan cabang jika ada
      if (models.Branch) {
        BankAccount.belongsTo(models.Branch, {
          foreignKey: 'branchId',
          as: 'branch'
        });
      }
    }
  }
  
  BankAccount.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    partnerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'partners',
        key: 'id'
      }
    },
    branchId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'branches',
        key: 'id'
      }
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    accountNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bankName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    type: {
      type: DataTypes.ENUM('cash', 'bank'),
      allowNull: false,
      defaultValue: 'cash'
    },
    balance: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0
    },
    currency: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'IDR'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'BankAccount',
    tableName: 'bank_accounts',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });
  
  return BankAccount;
};
