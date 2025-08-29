const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const TaxTransaction = sequelize.define('TaxTransaction', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    transactionId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      comment: 'Unique transaction identifier'
    },
    taxType: {
      type: DataTypes.ENUM('PPN_OUTPUT', 'PPN_INPUT', 'PPH21', 'PPH23', 'PPH_BADAN'),
      allowNull: false,
      comment: 'Type of tax transaction'
    },
    sourceModule: {
      type: DataTypes.ENUM('POS', 'INVENTORY', 'FINANCE', 'HR'),
      allowNull: false,
      comment: 'Source module that generated the tax'
    },
    sourceTransactionId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Reference to original transaction ID'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      comment: 'Transaction description'
    },
    baseAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Base amount before tax'
    },
    taxRate: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Tax rate percentage'
    },
    taxAmount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false,
      defaultValue: 0,
      comment: 'Calculated tax amount'
    },
    invoiceNumber: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Related invoice number'
    },
    customerSupplier: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Customer or supplier name'
    },
    transactionDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'Transaction date'
    },
    period: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'Tax period (YYYY-MM format)'
    },
    status: {
      type: DataTypes.ENUM('DRAFT', 'POSTED', 'PAID', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'DRAFT',
      comment: 'Transaction status'
    },
    journalEntryId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Related journal entry ID'
    },
    branchId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Branch identifier'
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Tenant identifier for multi-tenancy'
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Additional metadata in JSON format'
    },
    createdBy: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'User who created the record'
    },
    updatedBy: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'User who last updated the record'
    }
  }, {
    tableName: 'tax_transactions',
    timestamps: true,
    paranoid: true, // Soft delete
    indexes: [
      {
        fields: ['transactionId']
      },
      {
        fields: ['taxType']
      },
      {
        fields: ['sourceModule']
      },
      {
        fields: ['transactionDate']
      },
      {
        fields: ['period']
      },
      {
        fields: ['status']
      },
      {
        fields: ['branchId']
      },
      {
        fields: ['tenantId']
      },
      {
        fields: ['sourceTransactionId']
      }
    ],
    hooks: {
      beforeCreate: (transaction, options) => {
        // Auto-generate transaction ID if not provided
        if (!transaction.transactionId) {
          const prefix = transaction.taxType === 'PPN_OUTPUT' || transaction.taxType === 'PPN_INPUT' ? 'PPN' : 
                        transaction.taxType === 'PPH21' ? 'PPH21' :
                        transaction.taxType === 'PPH23' ? 'PPH23' : 'PPH';
          transaction.transactionId = `${prefix}-${Date.now()}`;
        }
        
        // Set period if not provided
        if (!transaction.period) {
          const date = new Date(transaction.transactionDate);
          transaction.period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }
      },
      beforeUpdate: (transaction, options) => {
        // Update period if transaction date changed
        if (transaction.changed('transactionDate')) {
          const date = new Date(transaction.transactionDate);
          transaction.period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        }
      }
    }
  });

  // Class methods
  TaxTransaction.associate = function(models) {
    // Define associations here if needed
    // Example: TaxTransaction.belongsTo(models.User, { foreignKey: 'createdBy' });
  };

  // Instance methods
  TaxTransaction.prototype.calculateTax = function() {
    this.taxAmount = (this.baseAmount * this.taxRate / 100).toFixed(2);
    return this.taxAmount;
  };

  TaxTransaction.prototype.getFormattedPeriod = function() {
    const [year, month] = this.period.split('-');
    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
  };

  // Static methods
  TaxTransaction.getTaxSummaryByPeriod = async function(period, taxType = null) {
    const whereClause = { period };
    if (taxType) {
      whereClause.taxType = taxType;
    }

    const summary = await this.findAll({
      where: whereClause,
      attributes: [
        'taxType',
        [sequelize.fn('COUNT', sequelize.col('id')), 'transactionCount'],
        [sequelize.fn('SUM', sequelize.col('baseAmount')), 'totalBaseAmount'],
        [sequelize.fn('SUM', sequelize.col('taxAmount')), 'totalTaxAmount']
      ],
      group: ['taxType']
    });

    return summary;
  };

  TaxTransaction.getPPNSummary = async function(period) {
    const ppnTransactions = await this.findAll({
      where: {
        period,
        taxType: ['PPN_OUTPUT', 'PPN_INPUT']
      },
      attributes: [
        'taxType',
        [sequelize.fn('SUM', sequelize.col('taxAmount')), 'totalAmount']
      ],
      group: ['taxType']
    });

    const summary = {
      inputVAT: 0,
      outputVAT: 0,
      netVAT: 0
    };

    ppnTransactions.forEach(transaction => {
      if (transaction.taxType === 'PPN_INPUT') {
        summary.inputVAT = parseFloat(transaction.dataValues.totalAmount) || 0;
      } else if (transaction.taxType === 'PPN_OUTPUT') {
        summary.outputVAT = parseFloat(transaction.dataValues.totalAmount) || 0;
      }
    });

    summary.netVAT = summary.outputVAT - summary.inputVAT;
    return summary;
  };

  return TaxTransaction;
};
