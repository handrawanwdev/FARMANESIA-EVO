'use strict';

module.exports = (sequelize, DataTypes) => {
  const Transaction = sequelize.define('Transaction', {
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
    customerId: {
      type: DataTypes.UUID,
      references: {
        model: 'customers',
        key: 'id'
      }
    },
    employeeId: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    total: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    tax: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },
    discount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0
    },
    paymentMethod: {
      type: DataTypes.STRING,
      defaultValue: 'cash'
    },
    paymentStatus: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'paid', 'partial', 'failed', 'refunded', 'canceled']]
      }
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'processing', 'completed', 'canceled', 'refunded']]
      }
    },
    notes: {
      type: DataTypes.TEXT
    },
    isPaid: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    paymentDelay: {
      type: DataTypes.INTEGER, // Dalam hari
      defaultValue: 0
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
    tableName: 'transactions',
    timestamps: true,
    indexes: [
      {
        fields: ['partnerId']
      },
      {
        fields: ['customerId']
      },
      {
        fields: ['employeeId']
      },
      {
        fields: ['status']
      },
      {
        fields: ['paymentStatus']
      },
      {
        fields: ['createdAt']
      }
    ]
  });

  Transaction.associate = (models) => {
    // Relasi dengan Partner
    Transaction.belongsTo(models.Partner, {
      foreignKey: 'partnerId',
      as: 'partner'
    });

    // Relasi dengan TransactionItem
    Transaction.hasMany(models.TransactionItem, {
      foreignKey: 'transactionId',
      as: 'items'
    });

    // Relasi dengan User (sebagai employee)
    if (models.User) {
      Transaction.belongsTo(models.User, {
        foreignKey: 'employeeId',
        as: 'employee'
      });
    }

    // Relasi dengan Customer (jika ada model Customer)
    if (models.Customer) {
      Transaction.belongsTo(models.Customer, {
        foreignKey: 'customerId',
        as: 'customer'
      });
    }
  };

  return Transaction;
};
