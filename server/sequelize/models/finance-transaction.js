'use strict';

module.exports = (sequelize, DataTypes) => {
  const FinanceTransaction = sequelize.define('FinanceTransaction', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'tenants',
        key: 'id'
      }
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    type: {
      type: DataTypes.ENUM('INCOME', 'EXPENSE', 'TRANSFER'),
      allowNull: false
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false
    },
    referenceNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'transaction_categories',
        key: 'id'
      }
    },
    accountId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'bank_accounts',
        key: 'id'
      }
    },
    destinationAccountId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'bank_accounts',
        key: 'id'
      }
    },
    referenceId: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'ID referensi ke dokumen lain, bisa invoice, purchase order, dll'
    },
    referenceType: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Tipe referensi, bisa INVOICE, PO, dll'
    },
    attachments: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: []
    },
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {}
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    recurringRule: {
      type: DataTypes.JSONB,
      allowNull: true
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    updatedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'finance_transactions',
    timestamps: true
  });

  FinanceTransaction.associate = (models) => {
    // Relasi dengan tenant
    FinanceTransaction.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });

    // Relasi dengan kategori
    FinanceTransaction.belongsTo(models.TransactionCategory, {
      foreignKey: 'categoryId',
      as: 'category'
    });

    // Relasi dengan akun bank
    FinanceTransaction.belongsTo(models.BankAccount, {
      foreignKey: 'accountId',
      as: 'account'
    });

    // Relasi dengan akun bank tujuan (untuk transfer)
    FinanceTransaction.belongsTo(models.BankAccount, {
      foreignKey: 'destinationAccountId',
      as: 'destinationAccount'
    });

    // Relasi dengan user sebagai creator
    FinanceTransaction.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'createdByUser'
    });

    // Relasi dengan user sebagai updater
    FinanceTransaction.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updatedByUser'
    });
  };

  // Definisikan relasi
  FinanceTransaction.associate = (models) => {
    FinanceTransaction.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });
    
    FinanceTransaction.belongsTo(models.TransactionCategory, {
      foreignKey: 'categoryId',
      as: 'category'
    });
    
    FinanceTransaction.belongsTo(models.BankAccount, {
      foreignKey: 'accountId',
      as: 'account'
    });
    
    FinanceTransaction.belongsTo(models.BankAccount, {
      foreignKey: 'destinationAccountId',
      as: 'destinationAccount'
    });
    
    FinanceTransaction.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'creator'
    });
    
    FinanceTransaction.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updater'
    });
  };

  return FinanceTransaction;
};
