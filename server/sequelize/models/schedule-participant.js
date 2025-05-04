'use strict';

module.exports = (sequelize, DataTypes) => {
  const ScheduleParticipant = sequelize.define('ScheduleParticipant', {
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
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'ATTENDEE' // ORGANIZER, ATTENDEE, OPTIONAL
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'PENDING' // PENDING, ACCEPTED, DECLINED, TENTATIVE
    },
    notificationSent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    tenantId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'tenants',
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
    tableName: 'schedule_participants',
    timestamps: true
  });

  ScheduleParticipant.associate = function(models) {
    ScheduleParticipant.belongsTo(models.Tenant, { foreignKey: 'tenantId' });
    ScheduleParticipant.belongsTo(models.Schedule, { foreignKey: 'scheduleId' });
    ScheduleParticipant.belongsTo(models.User, { foreignKey: 'userId' });
  };

  return ScheduleParticipant;
};
