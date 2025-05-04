'use strict';

module.exports = (sequelize, DataTypes) => {
  const Appointment = sequelize.define('Appointment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    scheduleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'schedules',
        key: 'id'
      }
    },
    customerId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'customers',
        key: 'id'
      }
    },
    doctorId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'SCHEDULED' // SCHEDULED, COMPLETED, CANCELLED, NO_SHOW
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'REGULAR' // REGULAR, FOLLOW_UP, EMERGENCY, CONSULTATION
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30, // Duration in minutes
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'tenants',
        key: 'id'
      }
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'appointments',
    timestamps: true
  });

  Appointment.associate = function(models) {
    Appointment.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    Appointment.belongsTo(models.Schedule, { foreignKey: 'scheduleId' });
    Appointment.belongsTo(models.Customer, { foreignKey: 'customerId' });
    Appointment.belongsTo(models.User, { foreignKey: 'doctorId', as: 'doctor' });
    Appointment.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
  };

  return Appointment;
};
