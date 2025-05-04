'use strict';

module.exports = (sequelize, DataTypes) => {
  const PosShift = sequelize.define('PosShift', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: true
    },
    startingCash: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    cashIn: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    cashOut: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    expectedCash: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0
    },
    actualCash: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    discrepancy: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'ACTIVE' // ACTIVE, CLOSED
    },
    cashierId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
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
    tableName: 'pos_shifts',
    timestamps: true
  });

  PosShift.associate = function(models) {
    PosShift.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    PosShift.belongsTo(models.User, { foreignKey: 'cashierId', as: 'cashier' });
    PosShift.hasMany(models.Transaction, { foreignKey: 'shiftId' });
  };

  return PosShift;
};
