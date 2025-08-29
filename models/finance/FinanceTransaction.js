'use strict';

module.exports = (sequelize, DataTypes) => {
  const FinanceTransaction = sequelize.define('FinanceTransaction', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    type: {
      type: DataTypes.ENUM('INCOME', 'EXPENSE', 'TRANSFER'),
      allowNull: false
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    description: {
      type: DataTypes.TEXT
    },
    categoryId: {
      type: DataTypes.UUID,
      references: {
        model: 'transaction_categories',
        key: 'id'
      }
    },
    accountId: {
      type: DataTypes.UUID,
      references: {
        model: 'bank_accounts',
        key: 'id'
      }
    },
    destinationAccountId: {
      type: DataTypes.UUID,
      references: {
        model: 'bank_accounts',
        key: 'id'
      }
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'partners',
        key: 'id'
      }
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    updatedBy: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    referenceNumber: {
      type: DataTypes.STRING(100)
    },
    notes: {
      type: DataTypes.TEXT
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    recurringRule: {
      type: DataTypes.JSONB
    },
    attachments: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    referenceId: {
      type: DataTypes.UUID
    },
    referenceType: {
      type: DataTypes.STRING(50)
    },
    deletedAt: {
      type: DataTypes.DATE
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'finance_transactions',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['tenantId']
      },
      {
        fields: ['type']
      },
      {
        fields: ['date']
      },
      {
        fields: ['categoryId']
      },
      {
        fields: ['accountId']
      },
      {
        fields: ['createdBy']
      },
      {
        fields: ['referenceNumber']
      }
    ]
  });

  FinanceTransaction.associate = (models) => {
    // Relasi dengan TransactionCategory
    FinanceTransaction.belongsTo(models.TransactionCategory, {
      foreignKey: 'categoryId',
      as: 'category'
    });

    // Relasi dengan BankAccount (source account)
    FinanceTransaction.belongsTo(models.BankAccount, {
      foreignKey: 'accountId',
      as: 'account'
    });

    // Relasi dengan BankAccount (destination account for transfers)
    FinanceTransaction.belongsTo(models.BankAccount, {
      foreignKey: 'destinationAccountId',
      as: 'destinationAccount'
    });

    // Relasi dengan Partner (tenant)
    FinanceTransaction.belongsTo(models.Partner, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });

    // Relasi dengan User (creator)
    FinanceTransaction.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'creator'
    });

    // Relasi dengan User (updater)
    FinanceTransaction.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updater'
    });
  };

  return FinanceTransaction;
};
