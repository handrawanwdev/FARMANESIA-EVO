'use strict';

module.exports = (sequelize, DataTypes) => {
  const Employee = sequelize.define('Employee', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    tenant_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF'),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'on_leave'),
      defaultValue: 'active'
    }
  }, {
    tableName: 'employees',
    schema: 'schedules',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  Employee.associate = function(models) {
    // Employee has many EmployeeSchedules
    Employee.hasMany(models.EmployeeSchedule, {
      foreignKey: 'employee_id',
      as: 'schedules'
    });
    
    // Employee has many Appointments
    Employee.hasMany(models.Appointment, {
      foreignKey: 'employee_id',
      as: 'appointments'
    });
    
    // Employee has many requested ScheduleExchanges (as requester)
    Employee.hasMany(models.ScheduleExchange, {
      foreignKey: 'requester_id',
      as: 'requestedExchanges'
    });
    
    // Employee has many received ScheduleExchanges (as requested)
    Employee.hasMany(models.ScheduleExchange, {
      foreignKey: 'requested_id',
      as: 'receivedExchanges'
    });
  };

  return Employee;
};
