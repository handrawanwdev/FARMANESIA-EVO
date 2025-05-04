'use strict';

module.exports = (sequelize, DataTypes) => {
  const CustomerSegment = sequelize.define('CustomerSegment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    customerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'customers',
        key: 'id'
      }
    },
    segment: {
      type: DataTypes.ENUM('platinum', 'gold', 'silver', 'bronze', 'new'),
      allowNull: false,
      defaultValue: 'new'
    },
    rfmScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'RFM (Recency, Frequency, Monetary) combined score'
    },
    recencyScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'How recently the customer made a purchase (1-5)'
    },
    frequencyScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'How often the customer makes purchases (1-5)'
    },
    monetaryScore: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'How much the customer spends (1-5)'
    },
    lastPurchaseDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    purchaseFrequency: {
      type: DataTypes.FLOAT,
      allowNull: true,
      comment: 'Average number of purchases per month'
    },
    averageOrderValue: {
      type: DataTypes.FLOAT,
      allowNull: true,
      comment: 'Average value of each order'
    },
    lifetimePurchases: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
      comment: 'Total number of purchases made by customer'
    },
    lifetimeValue: {
      type: DataTypes.FLOAT,
      allowNull: true,
      defaultValue: 0,
      comment: 'Total lifetime value of customer'
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'tenants',
        key: 'id'
      }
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
    tableName: 'customer_segments',
    timestamps: true,
    indexes: [
      {
        unique: true, 
        fields: ['customerId', 'tenantId']
      }
    ]
  });

  CustomerSegment.associate = function(models) {
    CustomerSegment.belongsTo(models.Customer, { foreignKey: 'customerId' });
    CustomerSegment.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
  };

  return CustomerSegment;
};
