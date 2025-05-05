'use strict';

module.exports = (sequelize, DataTypes) => {
  const ScheduleExchange = sequelize.define('ScheduleExchange', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    requester_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: {
          tableName: 'employees',
          schema: 'schedules'
        },
        key: 'id'
      }
    },
    requested_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: {
          tableName: 'employees',
          schema: 'schedules'
        },
        key: 'id'
      }
    },
    requester_schedule_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: {
          tableName: 'employee_schedules',
          schema: 'schedules'
        },
        key: 'id'
      }
    },
    requested_schedule_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: {
          tableName: 'employee_schedules',
          schema: 'schedules'
        },
        key: 'id'
      }
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending'
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    response_note: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'schedule_exchanges',
    schema: 'schedules',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  ScheduleExchange.associate = function(models) {
    // ScheduleExchange belongs to Employee (requester)
    ScheduleExchange.belongsTo(models.Employee, {
      foreignKey: 'requester_id',
      as: 'requester'
    });
    
    // ScheduleExchange belongs to Employee (requested)
    ScheduleExchange.belongsTo(models.Employee, {
      foreignKey: 'requested_id',
      as: 'requested'
    });
    
    // ScheduleExchange belongs to EmployeeSchedule (requesterSchedule)
    ScheduleExchange.belongsTo(models.EmployeeSchedule, {
      foreignKey: 'requester_schedule_id',
      as: 'requesterSchedule'
    });
    
    // ScheduleExchange belongs to EmployeeSchedule (requestedSchedule)
    ScheduleExchange.belongsTo(models.EmployeeSchedule, {
      foreignKey: 'requested_schedule_id',
      as: 'requestedSchedule'
    });
  };

  return ScheduleExchange;
};
