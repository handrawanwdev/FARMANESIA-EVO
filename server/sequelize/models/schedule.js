'use strict';

module.exports = (sequelize, DataTypes) => {
  const Schedule = sequelize.define('Schedule', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: false
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: false
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'GENERAL' // GENERAL, APPOINTMENT, MEETING, REMINDER
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'SCHEDULED' // SCHEDULED, COMPLETED, CANCELLED, RESCHEDULED
    },
    recurring: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    recurringPattern: {
      type: DataTypes.JSON,
      allowNull: true
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true
    },
    allDay: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    color: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '#ef4444' // Default to red color
    },
    reminderTime: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Minutes before event to send reminder'
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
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
    tableName: 'schedules',
    timestamps: true
  });

  Schedule.associate = function(models) {
    Schedule.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    Schedule.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    Schedule.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    Schedule.hasMany(models.Appointment, { foreignKey: 'scheduleId' });
    Schedule.hasMany(models.ScheduleParticipant, { foreignKey: 'scheduleId', as: 'participants' });
  };

  return Schedule;
};
