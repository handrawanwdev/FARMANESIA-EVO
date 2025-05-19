'use strict';

const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Shift extends Model {
    static associate(models) {
      Shift.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user',
      });
      Shift.belongsTo(models.User, {
        foreignKey: 'approvedById',
        as: 'approvedBy',
      });
      Shift.hasMany(models.Transaction, {
        foreignKey: 'shiftId',
        as: 'transactions',
      });
    }
  }

  Shift.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      startTime: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      endTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      startingCash: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      endingCash: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM('OPEN', 'CLOSED', 'PENDING_APPROVAL'),
        defaultValue: 'OPEN',
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      approvedById: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      approvedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      tenantId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      branchId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'Branches',
          key: 'id',
        },
      },
    },
    {
      sequelize,
      modelName: 'Shift',
      tableName: 'Shifts',
      timestamps: true,
      paranoid: true,
    }
  );

  return Shift;
};
