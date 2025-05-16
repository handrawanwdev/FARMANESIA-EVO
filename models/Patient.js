'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Patient extends Model {
    static associate(models) {
      // Associations/Relations
      Patient.hasMany(models.Appointment, {
        foreignKey: 'patientId',
        as: 'appointments'
      });
      
      Patient.hasMany(models.MedicalRecord, {
        foreignKey: 'patientId',
        as: 'medicalRecords'
      });
      
      Patient.hasMany(models.Prescription, {
        foreignKey: 'patientId',
        as: 'prescriptions'
      });
    }
  }
  
  Patient.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `P-${year}${month}${day}-${random}`;
      }
    },
    medicalRecordNumber: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other')
    },
    address: {
      type: DataTypes.TEXT
    },
    phone: {
      type: DataTypes.STRING
    },
    email: {
      type: DataTypes.STRING
    },
    bloodType: {
      type: DataTypes.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown')
    },
    allergies: {
      type: DataTypes.TEXT
    },
    chronicConditions: {
      type: DataTypes.TEXT
    },
    emergencyContactName: {
      type: DataTypes.STRING
    },
    emergencyContactPhone: {
      type: DataTypes.STRING
    },
    emergencyContactRelation: {
      type: DataTypes.STRING
    },
    insuranceProvider: {
      type: DataTypes.STRING
    },
    insuranceNumber: {
      type: DataTypes.STRING
    },
    lastVisitDate: {
      type: DataTypes.DATE
    },
    registrationDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active'
    },
    notes: {
      type: DataTypes.TEXT
    },
    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Patient',
    tableName: 'patients',
    timestamps: true,
    paranoid: true // Enable soft deletion
  });
  
  return Patient;
};
