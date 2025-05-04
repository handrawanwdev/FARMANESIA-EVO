'use strict';

module.exports = (sequelize, DataTypes) => {
  const ShiftChange = sequelize.define(
    'ShiftChange', 
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'User',
          key: 'id'
        }
      },
      originalScheduleId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Schedule',
          key: 'id'
        }
      },
      newScheduleId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'Schedule',
          key: 'id'
        }
      },
      requestDate: {
        type: DataTypes.DATE,
        allowNull: false
      },
      approvalDate: {
        type: DataTypes.DATE,
        allowNull: true
      },
      approvedById: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'User',
          key: 'id'
        }
      },
      status: {
        type: DataTypes.ENUM,
        values: ['PENDING', 'APPROVED', 'REJECTED'],
        defaultValue: 'PENDING'
      },
      reason: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      tenantId: {
        type: DataTypes.UUID,
        allowNull: false
      }
    },
    {
      tableName: 'shift_changes',
      timestamps: true,
      underscored: true
    }
  );

  ShiftChange.associate = (models) => {
    ShiftChange.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });

    ShiftChange.belongsTo(models.User, {
      foreignKey: 'approvedById',
      as: 'approver'
    });

    ShiftChange.belongsTo(models.Schedule, {
      foreignKey: 'originalScheduleId',
      as: 'originalSchedule'
    });

    ShiftChange.belongsTo(models.Schedule, {
      foreignKey: 'newScheduleId',
      as: 'newSchedule'
    });

    ShiftChange.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });
  };

  return ShiftChange;
};
