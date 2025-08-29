const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const FinanceLedgerEntry = sequelize.define('FinanceLedgerEntry', {
    id: {
      type: DataTypes.STRING(50),
      primaryKey: true,
      allowNull: false
    },
    entryDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    referenceNumber: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    account: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    accountCode: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    debit: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    credit: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    invoiceId: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    transactionType: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    documentNumber: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    branch: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: 'branch1'
    },
    status: {
      type: DataTypes.ENUM('verified', 'pending', 'rejected'),
      allowNull: false,
      defaultValue: 'pending'
    },
    tenantId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'default-tenant'
    }
  }, {
    tableName: 'finance_ledger_entries',
    timestamps: true,
    indexes: [
      {
        fields: ['tenantId']
      },
      {
        fields: ['entryDate']
      },
      {
        fields: ['account']
      },
      {
        fields: ['status']
      },
      {
        fields: ['referenceNumber']
      },
      {
        fields: ['branch']
      }
    ]
  });

  // Class methods
  FinanceLedgerEntry.getByDateRange = async function(startDate, endDate, tenantId = 'default-tenant') {
    return await this.findAll({
      where: {
        entryDate: {
          [sequelize.Sequelize.Op.between]: [startDate, endDate]
        },
        tenantId
      },
      order: [['entryDate', 'DESC']]
    });
  };

  FinanceLedgerEntry.getByAccount = async function(account, tenantId = 'default-tenant') {
    return await this.findAll({
      where: {
        account,
        tenantId
      },
      order: [['entryDate', 'DESC']]
    });
  };

  FinanceLedgerEntry.getByStatus = async function(status, tenantId = 'default-tenant') {
    return await this.findAll({
      where: {
        status,
        tenantId
      },
      order: [['entryDate', 'DESC']]
    });
  };

  FinanceLedgerEntry.getTotalsByAccount = async function(tenantId = 'default-tenant') {
    return await this.findAll({
      attributes: [
        'account',
        [sequelize.fn('SUM', sequelize.col('debit')), 'totalDebit'],
        [sequelize.fn('SUM', sequelize.col('credit')), 'totalCredit']
      ],
      where: {
        tenantId
      },
      group: ['account'],
      order: [['account', 'ASC']]
    });
  };

  // Instance methods
  FinanceLedgerEntry.prototype.verify = async function() {
    this.status = 'verified';
    return await this.save();
  };

  FinanceLedgerEntry.prototype.reject = async function() {
    this.status = 'rejected';
    return await this.save();
  };

  return FinanceLedgerEntry;
};
