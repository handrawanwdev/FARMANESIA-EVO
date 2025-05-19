'use strict';
const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Prescription extends Model {
    static associate(models) {
      Prescription.belongsTo(models.Appointment, {
        foreignKey: 'appointmentId',
        as: 'appointment'
      });
      Prescription.belongsTo(models.User, {
        foreignKey: 'doctorId',
        as: 'doctor'
      });
      Prescription.belongsTo(models.User, {
        foreignKey: 'patientId',
        as: 'patient'
      });
      Prescription.hasMany(models.PrescriptionItem, {
        foreignKey: 'prescriptionId',
        as: 'items'
      });
    }
  }
  
  Prescription.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `rx_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 9)}`,
    },
    appointmentId: {
      type: DataTypes.STRING,
      references: {
        model: 'appointments',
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
    patientId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    prescriptionDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    expiryDate: {
      type: DataTypes.DATE
    },
    status: {
      type: DataTypes.ENUM('draft', 'active', 'filled', 'partially-filled', 'expired', 'cancelled'),
      defaultValue: 'draft'
    },
    notes: {
      type: DataTypes.TEXT
    },
    diagnosis: {
      type: DataTypes.TEXT
    },
    diagnosisCode: {
      type: DataTypes.STRING
    },
    isInsurance: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    insuranceId: {
      type: DataTypes.STRING
    },
    insuranceApprovalCode: {
      type: DataTypes.STRING
    },
    dispensingPharmacistId: {
      type: DataTypes.STRING,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    filledDate: {
      type: DataTypes.DATE
    },
    isBilled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    tenantId: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Prescription',
    tableName: 'prescriptions',
    timestamps: true,
    paranoid: true
  });
  
  return Prescription;
};
