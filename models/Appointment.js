'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Appointment extends Model {
    static associate(models) {
      Appointment.belongsTo(models.User, { 
        foreignKey: 'doctorId', 
        as: 'doctor' 
      });
      Appointment.belongsTo(models.User, { 
        foreignKey: 'patientId', 
        as: 'patient' 
      });
      Appointment.hasMany(models.Prescription, {
        foreignKey: 'appointmentId',
        as: 'prescriptions'
      });
      Appointment.hasMany(models.MedicalRecord, {
        foreignKey: 'appointmentId',
        as: 'medicalRecords'
      });
    }
  }
  
  Appointment.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `apt_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 9)}`,
    },
    patientId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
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
    timeSlot: {
      type: DataTypes.STRING,
      allowNull: false
    },
    duration: {
      type: DataTypes.INTEGER,
      defaultValue: 30
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'),
      defaultValue: 'scheduled'
    },
    reason: {
      type: DataTypes.TEXT
    },
    notes: {
      type: DataTypes.TEXT
    },
    department: {
      type: DataTypes.STRING
    },
    appointmentType: {
      type: DataTypes.STRING,
      defaultValue: 'regular'
    },
    isUrgent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    isBilled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    insuranceVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    insuranceId: {
      type: DataTypes.STRING
    },
    reminderSent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Appointment',
    tableName: 'appointments',
    timestamps: true,
    paranoid: true // Enable soft deletion
  });
  
  return Appointment;
};
