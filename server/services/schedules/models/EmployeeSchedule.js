'use strict';

module.exports = (sequelize, DataTypes) => {
  const EmployeeSchedule = sequelize.define('EmployeeSchedule', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    employee_id: {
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
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    shift: {
      type: DataTypes.ENUM('Pagi', 'Siang', 'Malam', 'Libur'),
      allowNull: false
    },
    start_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    end_time: {
      type: DataTypes.TIME,
      allowNull: true
    }
  }, {
    tableName: 'employee_schedules',
    schema: 'schedules',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  EmployeeSchedule.associate = function(models) {
    // EmployeeSchedule belongs to Employee
    EmployeeSchedule.belongsTo(models.Employee, {
      foreignKey: 'employee_id',
      as: 'employee'
    });
    
    // EmployeeSchedule has many ScheduleExchanges (as requesterSchedule)
    EmployeeSchedule.hasMany(models.ScheduleExchange, {
      foreignKey: 'requester_schedule_id',
      as: 'requestedExchanges'
    });
    
    // EmployeeSchedule has many ScheduleExchanges (as requestedSchedule)
    EmployeeSchedule.hasMany(models.ScheduleExchange, {
      foreignKey: 'requested_schedule_id',
      as: 'receivedExchanges'
    });
  };

  return EmployeeSchedule;
};
