'use strict';

module.exports = (sequelize, DataTypes) => {
  const FinanceSetting = sequelize.define('FinanceSetting', {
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
    defaultCurrencyId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'currencies',
        key: 'id'
      }
    },
    fiscalYearStart: {
      type: DataTypes.STRING(7), // Format: MM-DD (Bulan-Tanggal)
      allowNull: true,
      defaultValue: '01-01' // Default 1 Januari
    },
    accountingMethod: {
      type: DataTypes.ENUM('CASH', 'ACCRUAL'),
      allowNull: false,
      defaultValue: 'ACCRUAL'
    },
    taxIdentificationNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    taxRegistrationName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    invoicePrefix: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'INV'
    },
    invoiceNumberFormat: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '{PREFIX}-{YEAR}-{MONTH}-{NUMBER}'
    },
    invoiceStartNumber: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 1
    },
    invoiceDueDays: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 30
    },
    invoiceNotes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    showLogo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    showSignature: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    signatureName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    signaturePosition: {
      type: DataTypes.STRING,
      allowNull: true
    },
    colorScheme: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500',
        income: '#10b981',     // Hijau untuk income
        expense: '#ef4444'     // Merah untuk expense
      }
    },
    defaultSettings: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {}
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
    tableName: 'finance_settings',
    timestamps: true
  });

  FinanceSetting.associate = (models) => {
    // Relasi dengan tenant
    FinanceSetting.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });

    // Relasi dengan mata uang default
    if (models.Currency) {
      FinanceSetting.belongsTo(models.Currency, {
        foreignKey: 'defaultCurrencyId',
        as: 'defaultCurrency'
      });
    }

    // Relasi dengan user sebagai creator
    FinanceSetting.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'createdByUser'
    });

    // Relasi dengan user sebagai updater
    FinanceSetting.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updatedByUser'
    });
  };

  return FinanceSetting;
};
