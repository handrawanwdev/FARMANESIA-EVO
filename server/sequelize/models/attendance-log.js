'use strict';

module.exports = (sequelize, DataTypes) => {
  const AttendanceLog = sequelize.define(
    'AttendanceLog', 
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
      scheduleId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'Schedule',
          key: 'id'
        }
      },
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false
      },
      checkInTime: {
        type: DataTypes.DATE,
        allowNull: true
      },
      checkOutTime: {
        type: DataTypes.DATE,
        allowNull: true
      },
      scheduledStartTime: {
        type: DataTypes.DATE,
        allowNull: true
      },
      scheduledEndTime: {
        type: DataTypes.DATE,
        allowNull: true
      },
      status: {
        type: DataTypes.ENUM,
        values: ['PRESENT', 'ABSENT', 'LATE', 'EARLY_LEAVE', 'LEAVE'],
        defaultValue: 'ABSENT'
      },
      lateMinutes: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      earlyLeaveMinutes: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      tenantId: {
        type: DataTypes.UUID,
        allowNull: false
      }
    },
    {
      tableName: 'attendance_logs',
      timestamps: true,
      underscored: true
    }
  );

  AttendanceLog.associate = (models) => {
    AttendanceLog.belongsTo(models.User, {
      foreignKey: 'userId',
      as: 'user'
    });

    AttendanceLog.belongsTo(models.Schedule, {
      foreignKey: 'scheduleId',
      as: 'schedule'
    });

    AttendanceLog.belongsTo(models.Tenant, {
      foreignKey: 'tenantId',
      as: 'tenant'
    });
  };

  return AttendanceLog;
};
