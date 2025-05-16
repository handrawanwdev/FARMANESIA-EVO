'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class DoctorSchedule extends Model {
    static associate(models) {
      DoctorSchedule.belongsTo(models.User, {
        foreignKey: 'doctorId',
        as: 'doctor'
      });
    }
  }
  
  DoctorSchedule.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `dsch_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 9)}`,
    },
    doctorId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    startTime: {
      type: DataTypes.STRING,
      allowNull: false
    },
    endTime: {
      type: DataTypes.STRING,
      allowNull: false
    },
    isAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    isRecurring: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    recurrencePattern: {
      type: DataTypes.STRING
    },
    maximumPatients: {
      type: DataTypes.INTEGER,
      defaultValue: 8
    },
    breakTimes: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    notes: {
      type: DataTypes.TEXT
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'DoctorSchedule',
    tableName: 'doctor_schedules',
    timestamps: true,
    paranoid: true
  });
  
  return DoctorSchedule;
};
