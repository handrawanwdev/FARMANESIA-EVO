const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PaymentMethod = sequelize.define('PaymentMethod', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    type: {
      type: DataTypes.ENUM('cash', 'card', 'bank_transfer', 'digital_wallet', 'credit', 'other'),
      allowNull: false,
      defaultValue: 'cash'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    requiresReference: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    processingFee: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.00
    },
    processingFeeType: {
      type: DataTypes.ENUM('fixed', 'percentage'),
      allowNull: false,
      defaultValue: 'fixed'
    },
    accountNumber: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    bankName: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    tenantId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'default-tenant'
    }
  }, {
    tableName: 'payment_methods',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['code', 'tenantId']
      },
      {
        fields: ['tenantId']
      },
      {
        fields: ['type']
      },
      {
        fields: ['isActive']
      }
    ]
  });

  // Class methods
  PaymentMethod.getActivePaymentMethods = async function(tenantId = 'default-tenant') {
    return await this.findAll({
      where: {
        isActive: true,
        tenantId
      },
      order: [['name', 'ASC']]
    });
  };

  PaymentMethod.getByType = async function(type, tenantId = 'default-tenant') {
    return await this.findAll({
      where: {
        type,
        isActive: true,
        tenantId
      },
      order: [['name', 'ASC']]
    });
  };

  PaymentMethod.calculateProcessingFee = function(amount, processingFee, processingFeeType) {
    if (processingFeeType === 'percentage') {
      return (amount * processingFee) / 100;
    }
    return processingFee;
  };

  // Instance methods
  PaymentMethod.prototype.calculateFee = function(amount) {
    return PaymentMethod.calculateProcessingFee(amount, this.processingFee, this.processingFeeType);
  };

  return PaymentMethod;
};
