'use strict';

module.exports = (sequelize, DataTypes) => {
  const TaxTransaction = sequelize.define('TaxTransaction', {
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
    taxId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'taxes',
        key: 'id'
      }
    },
    referenceId: {
      type: DataTypes.UUID,
      allowNull: true,
      comment: 'ID referensi ke dokumen terkait (invoice, transaksi, dll)'
    },
    referenceType: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Tipe referensi (INVOICE, TRANSACTION, PAYROLL, dll)'
    },
    referenceNumber: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Nomor referensi dokumen (nomor invoice, nomor transaksi, dll)'
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    dueDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    taxableAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    taxRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'PAID', 'PARTIALLY_PAID', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'PENDING'
    },
    paidAmount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    paidDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: true
    },
    paymentReference: {
      type: DataTypes.STRING,
      allowNull: true
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    documents: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: []
    },
    metadata: {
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
    tableName: 'tax_transactions',
    timestamps: true
  });

  TaxTransaction.associate = (models) => {
    // Relasi dengan tenant
    TaxTransaction.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });

    // Relasi dengan tax
    TaxTransaction.belongsTo(models.Tax, {
      foreignKey: 'taxId',
      as: 'tax'
    });

    // Relasi dengan user sebagai creator
    TaxTransaction.belongsTo(models.User, {
      foreignKey: 'createdBy',
      as: 'createdByUser'
    });

    // Relasi dengan user sebagai updater
    TaxTransaction.belongsTo(models.User, {
      foreignKey: 'updatedBy',
      as: 'updatedByUser'
    });
  };

  return TaxTransaction;
};
