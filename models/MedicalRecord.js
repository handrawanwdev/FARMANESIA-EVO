'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class MedicalRecord extends Model {
    static associate(models) {
      MedicalRecord.belongsTo(models.Appointment, {
        foreignKey: 'appointmentId',
        as: 'appointment'
      });
      MedicalRecord.belongsTo(models.User, {
        foreignKey: 'doctorId',
        as: 'doctor'
      });
      MedicalRecord.belongsTo(models.User, {
        foreignKey: 'patientId',
        as: 'patient'
      });
    }
  }
  
  MedicalRecord.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `mr_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 9)}`,
    },
    appointmentId: {
      type: DataTypes.STRING,
      references: {
        model: 'appointments',
        key: 'id'
      }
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
    recordDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    chiefComplaint: {
      type: DataTypes.TEXT
    },
    diagnosis: {
      type: DataTypes.TEXT
    },
    diagnosisCodes: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    procedureCodes: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    vitalSigns: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    weight: {
      type: DataTypes.FLOAT
    },
    height: {
      type: DataTypes.FLOAT
    },
    temperature: {
      type: DataTypes.FLOAT
    },
    bloodPressure: {
      type: DataTypes.STRING
    },
    pulse: {
      type: DataTypes.INTEGER
    },
    respiratoryRate: {
      type: DataTypes.INTEGER
    },
    oxygenSaturation: {
      type: DataTypes.FLOAT
    },
    physicalExamination: {
      type: DataTypes.TEXT
    },
    treatmentPlan: {
      type: DataTypes.TEXT
    },
    notes: {
      type: DataTypes.TEXT
    },
    followUpDate: {
      type: DataTypes.DATE
    },
    isConfidential: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'MedicalRecord',
    tableName: 'medical_records',
    timestamps: true,
    paranoid: true
  });
  
  return MedicalRecord;
};
