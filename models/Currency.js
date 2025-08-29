const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Currency = sequelize.define('Currency', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    code: {
      type: DataTypes.STRING(3),
      allowNull: false,
      unique: true,
      validate: {
        len: [3, 3],
        isUppercase: true
      }
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    symbol: {
      type: DataTypes.STRING(10),
      allowNull: false
    },
    exchangeRate: {
      type: DataTypes.DECIMAL(10, 4),
      allowNull: false,
      defaultValue: 1.0000,
      validate: {
        min: 0.0001
      }
    },
    isBaseCurrency: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    lastUpdated: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    tenantId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'default-tenant'
    }
  }, {
    tableName: 'currencies',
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
        fields: ['isActive']
      },
      {
        fields: ['isBaseCurrency']
      }
    ],
    validate: {
      onlyOneBaseCurrency() {
        if (this.isBaseCurrency) {
          return Currency.findOne({
            where: {
              isBaseCurrency: true,
              tenantId: this.tenantId,
              id: { [sequelize.Sequelize.Op.ne]: this.id }
            }
          }).then(currency => {
            if (currency) {
              throw new Error('Only one base currency is allowed per tenant');
            }
          });
        }
      }
    }
  });

  // Class methods
  Currency.getBaseCurrency = async function(tenantId = 'default-tenant') {
    return await this.findOne({
      where: {
        isBaseCurrency: true,
        tenantId,
        isActive: true
      }
    });
  };

  Currency.getActiveCurrencies = async function(tenantId = 'default-tenant') {
    return await this.findAll({
      where: {
        isActive: true,
        tenantId
      },
      order: [['code', 'ASC']]
    });
  };

  Currency.convertAmount = async function(amount, fromCurrency, toCurrency, tenantId = 'default-tenant') {
    if (fromCurrency === toCurrency) {
      return amount;
    }

    const [fromRate, toRate] = await Promise.all([
      this.findOne({ where: { code: fromCurrency, tenantId, isActive: true } }),
      this.findOne({ where: { code: toCurrency, tenantId, isActive: true } })
    ]);

    if (!fromRate || !toRate) {
      throw new Error('Currency not found or inactive');
    }

    // Convert to base currency first, then to target currency
    const baseAmount = amount / fromRate.exchangeRate;
    return baseAmount * toRate.exchangeRate;
  };

  // Instance methods
  Currency.prototype.updateExchangeRate = async function(newRate) {
    this.exchangeRate = newRate;
    this.lastUpdated = new Date();
    return await this.save();
  };

  return Currency;
};
